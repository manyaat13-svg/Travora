const nominatimBase = (import.meta.env.VITE_NOMINATIM_URL || 'https://nominatim.openstreetmap.org').replace(/\/$/, '');
const osrmBase = (import.meta.env.VITE_OSRM_ROUTING_URL || 'https://router.project-osrm.org').replace(/\/$/, '');
let nominatimQueue = Promise.resolve();
let osrmQueue = Promise.resolve();

const readCache = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}');
  } catch {
    return {};
  }
};
const writeCache = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The in-memory result remains usable if browser storage is unavailable.
  }
};
const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
const readTimestamp = (key) => {
  try {
    return Number(localStorage.getItem(key) || 0);
  } catch {
    return 0;
  }
};
const writeTimestamp = (key, value) => {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // Request throttling still works in this module if storage is unavailable.
  }
};
export const validMapLocation = (location) =>
  Number.isFinite(location?.lat) &&
  Number.isFinite(location?.lng) &&
  Math.abs(location.lat) <= 90 &&
  Math.abs(location.lng) <= 180;

const categoryFromNominatim = (result) => {
  const type = (result.type || '').replaceAll('_', ' ');
  const classes = {
    amenity: 'Food & services',
    tourism: 'Attraction',
    historic: 'History',
    leisure: 'Leisure',
    natural: 'Nature',
    shop: 'Shopping',
    railway: 'Transport',
    highway: 'Transport',
  };
  if (result.class && classes[result.class]) return classes[result.class];
  return type ? type.replace(/\b\w/g, (letter) => letter.toUpperCase()) : 'Place';
};

async function fetchNominatimResults(query) {
  const normalized = query.trim().toLowerCase();
  const cacheKey = 'travora-nominatim-cache';
  const maxAge = 30 * 24 * 60 * 60 * 1000;
  const cached = readCache(cacheKey)[normalized];
  if (cached && Date.now() - cached.savedAt < maxAge && Array.isArray(cached.results)) {
    return cached.results;
  }

  const request = nominatimQueue.then(async () => {
    const currentCache = readCache(cacheKey);
    const previous = currentCache[normalized];
    if (previous && Date.now() - previous.savedAt < maxAge && Array.isArray(previous.results)) {
      return previous.results;
    }
    await wait(Math.max(0, 1100 - (Date.now() - readTimestamp('travora-nominatim-last-request'))));
    writeTimestamp('travora-nominatim-last-request', Date.now());
    const url = new URL(`${nominatimBase}/search`);
    url.search = new URLSearchParams({
      q: query.trim(),
      format: 'jsonv2',
      limit: '8',
      addressdetails: '1',
      namedetails: '1',
      extratags: '1',
      'accept-language': 'en',
    });
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    let response;
    let data;
    try {
      response = await fetch(url, {
        headers: { Accept: 'application/json' },
        referrerPolicy: 'strict-origin-when-cross-origin',
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`Nominatim returned HTTP ${response.status}.`);
      data = await response.json();
    } catch (error) {
      if (error.name === 'AbortError') throw new Error('Location search timed out. Please try again.');
      if (error.message?.startsWith('Nominatim returned HTTP ')) throw error;
      throw new Error('Location search could not connect. Check your connection and try again.');
    } finally {
      window.clearTimeout(timeout);
    }
    const seen = new Set();
    let results = (Array.isArray(data) ? data : [])
      .map((item) => {
        const location = { lat: Number(item.lat), lng: Number(item.lon) };
        const name = item.namedetails?.name || item.name || item.display_name?.split(',')[0] || '';
        if (!validMapLocation(location) || !name) return null;
        if (!item.osm_type || item.osm_id === undefined) return null;
        const id = `osm-${item.osm_type}-${item.osm_id}`;
        const dedupeKey = `${id}-${location.lat.toFixed(5)}-${location.lng.toFixed(5)}`;
        if (seen.has(dedupeKey)) return null;
        seen.add(dedupeKey);
        return {
          id,
          osmType: item.osm_type,
          osmId: item.osm_id,
          name,
          city: item.address?.city || item.address?.town || item.address?.village || item.address?.state || '',
          category: categoryFromNominatim(item),
          address: item.display_name || name,
          openingHours: item.extratags?.opening_hours || '',
          description: '',
          duration: '',
          image: '',
          interests: [],
          rating: null,
          location,
          source: 'nominatim',
        };
      })
      .filter(Boolean);
    const uniquePlaces = [];
    results = results.filter((result) => {
      if (uniquePlaces.some((place) => isSamePlace(place, result))) return false;
      uniquePlaces.push(result);
      return true;
    });
    const names = new Set(results.map((result) => result.name.trim().toLowerCase()));
    if (names.size === 1 && results.length > 1) results = results.slice(0, 1);
    const nextCache = { ...currentCache, [normalized]: { savedAt: Date.now(), results } };
    writeCache(cacheKey, Object.fromEntries(Object.entries(nextCache).slice(-100)));
    return results;
  });
  nominatimQueue = request.then(() => undefined, () => undefined);
  return request;
}

export function searchNominatimLocations(query) {
  if (!query.trim()) return Promise.resolve([]);
  return fetchNominatimResults(query);
}

export function geocodeWithNominatim(query) {
  return fetchNominatimResults(query).then((results) => {
    const result = results[0];
    return result ? { location: result.location, address: result.address } : null;
  });
}

export function isSamePlace(first, second) {
  if (!first || !second) return false;
  if (first.id === second.id) return true;
  if (first.osmType && first.osmId && first.osmType === second.osmType && first.osmId === second.osmId) {
    return true;
  }
  if (!validMapLocation(first.location) || !validMapLocation(second.location)) return false;
  const toRadians = (value) => (value * Math.PI) / 180;
  const dLat = toRadians(second.location.lat - first.location.lat);
  const dLng = toRadians(second.location.lng - first.location.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(first.location.lat)) *
      Math.cos(toRadians(second.location.lat)) *
      Math.sin(dLng / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) <= 15;
}

export function getOsrmRoute(places) {
  const routePlaces = places
    .filter((place) => validMapLocation(place.location))
    .slice(0, 25);
  if (routePlaces.length < 2) return Promise.resolve(null);
  const routeKey = routePlaces.map((place) => `${place.location.lat.toFixed(5)},${place.location.lng.toFixed(5)}`).join('|');
  const cacheKey = 'travora-osrm-route-cache';
  const cache = readCache(cacheKey);
  if (cache[routeKey]) return Promise.resolve(cache[routeKey]);

  const request = osrmQueue.then(async () => {
    const latestCache = readCache(cacheKey);
    if (latestCache[routeKey]) return latestCache[routeKey];
    const lastRequest = readTimestamp('travora-osrm-last-request');
    await wait(Math.max(0, 1100 - (Date.now() - lastRequest)));
    writeTimestamp('travora-osrm-last-request', Date.now());
    const waypoints = routePlaces
      .map((place) => `${place.location.lng},${place.location.lat}`)
      .join(';');
    const url = `${osrmBase}/route/v1/driving/${waypoints}?overview=full&geometries=geojson&steps=false`;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    let response;
    try {
      response = await fetch(url, {
        headers: { Accept: 'application/json' },
        referrerPolicy: 'strict-origin-when-cross-origin',
        signal: controller.signal,
      });
    } catch (error) {
      if (error.name === 'AbortError') throw new Error('Route calculation timed out. Please try again.');
      throw new Error('Route calculation could not connect. Check your connection and try again.');
    } finally {
      window.clearTimeout(timeout);
    }
    if (!response.ok) throw new Error(`OSRM returned HTTP ${response.status}.`);
    const data = await response.json();
    const route = data.routes?.[0];
    if (data.code !== 'Ok' || !route) return null;
    if (
      !Number.isFinite(route.distance) ||
      route.distance < 0 ||
      !Number.isFinite(route.duration) ||
      route.duration < 0
    ) {
      throw new Error('The route service returned invalid distance or duration data.');
    }
    const coordinates = route.geometry?.coordinates;
    if (
      !Array.isArray(coordinates) ||
      coordinates.length < 2 ||
      coordinates.some(
        (point) =>
          !Array.isArray(point) ||
          point.length < 2 ||
          !Number.isFinite(point[0]) ||
          !Number.isFinite(point[1]) ||
          Math.abs(point[0]) > 180 ||
          Math.abs(point[1]) > 90,
      )
    ) {
      throw new Error('The route service returned invalid map coordinates.');
    }
    const result = {
      coordinates,
      distanceMeters: route.distance,
      durationSeconds: route.duration,
      source: 'OSRM',
      stopCount: routePlaces.length,
      limited: places.length > routePlaces.length,
    };
    writeCache(cacheKey, { ...latestCache, [routeKey]: result });
    return result;
  });
  osrmQueue = request.then(() => undefined, () => undefined);
  return request;
}
