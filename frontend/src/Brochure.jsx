import { useEffect, useRef, useState } from 'react';

const imageSources = {
  jaipur: 'photo-1599661046827-dacff0c0f09a',
  varanasi: 'https://blogvaranasi.com/storage/pages/CxaFYDFuK7f0cYJK6F7G74OuTa0rgUBAeZvs0O23.webp',
  kerala: 'photo-1602216056096-3b40cc0c9944',
  himachal: 'https://realhimachal.in/wp-content/uploads/2025/07/Manali-1024x576.jpg',
  goa: 'photo-1512343879784-a960bf40e7f2',
  amalfi: 'photo-1533587851505-d119e13fa0d7',
  greece: 'photo-1533105079780-92b9be482077',
  kyoto: 'photo-1493976040374-85c8e12f0c0e',
  bali: 'photo-1537996194471-e657df975ab4',
  iceland: 'photo-1476610182048-b716b8518aae',
  food: 'photo-1517248135467-4c7edcad34c4',
  island: 'photo-1500375592092-40eb2168fd21',
};
const photoUrl = (key, width = 900) =>
  imageSources[key]?.startsWith('https://')
    ? imageSources[key]
    : `https://images.unsplash.com/${imageSources[key] || imageSources.coast}?auto=format&fit=crop&w=${width}&q=76`;
const categories = [
  'All places',
  'Popular attractions',
  'Hidden gems',
  'Food',
  'Shopping',
  'Experiences',
];

const indiaPlaces = [
  {
    id: 'jaipur-hawa',
    name: 'Hawa Mahal',
    city: 'Jaipur',
    region: 'Rajasthan, India',
    category: 'Popular attractions',
    description: 'The Palace of Winds, best seen in the soft light of morning.',
    image: 'jaipur',
    lat: 26.9239,
    lng: 75.8267,
    duration: 90,
    cost: 200,
  },
  {
    id: 'jaipur-city-palace',
    name: 'City Palace',
    city: 'Jaipur',
    region: 'Rajasthan, India',
    category: 'Popular attractions',
    description: 'Courtyards, royal collections and a beautiful blend of eras.',
    image: 'jaipur',
    lat: 26.9258,
    lng: 75.8237,
    duration: 120,
    cost: 700,
  },
  {
    id: 'jaipur-johari',
    name: 'Johari Bazaar',
    city: 'Jaipur',
    region: 'Rajasthan, India',
    category: 'Shopping',
    description: 'A colourful old-city market known for jewellery and textiles.',
    image: 'jaipur',
    lat: 26.9209,
    lng: 75.8267,
    duration: 90,
    cost: 1200,
  },
  {
    id: 'varanasi-assi',
    name: 'Assi Ghat at sunrise',
    city: 'Varanasi',
    region: 'Uttar Pradesh, India',
    category: 'Hidden gems',
    description: 'A quieter riverfront morning with boats and local rituals.',
    image: 'varanasi',
    lat: 25.2875,
    lng: 83.0067,
    duration: 90,
    cost: 100,
  },
  {
    id: 'varanasi-boat',
    name: 'Ganga sunrise boat ride',
    city: 'Varanasi',
    region: 'Uttar Pradesh, India',
    category: 'Experiences',
    description: 'See the ghats wake up from the river. Confirm boat fares locally.',
    image: 'varanasi',
    lat: 25.3176,
    lng: 82.9739,
    duration: 120,
    cost: 600,
  },
  {
    id: 'varanasi-food',
    name: 'Kachori & chai breakfast',
    city: 'Varanasi',
    region: 'Uttar Pradesh, India',
    category: 'Food',
    description: 'Try a classic local breakfast around the old-city lanes.',
    image: 'food',
    lat: 25.3109,
    lng: 83.0107,
    duration: 60,
    cost: 250,
  },
  {
    id: 'kerala-backwaters',
    name: 'Alappuzha backwater cruise',
    city: 'Alappuzha',
    region: 'Kerala, India',
    category: 'Experiences',
    description: 'A slow-water journey past palm-lined canals and village life.',
    image: 'kerala',
    lat: 9.4981,
    lng: 76.3389,
    duration: 180,
    cost: 1800,
  },
  {
    id: 'manali-hidimba',
    name: 'Hadimba Temple & cedar walk',
    city: 'Manali',
    region: 'Himachal Pradesh, India',
    category: 'Hidden gems',
    description: 'A forest-side temple and an easy walk through tall deodar trees.',
    image: 'himachal',
    lat: 32.2432,
    lng: 77.1892,
    duration: 120,
    cost: 100,
  },
  {
    id: 'goa-fontainhas',
    name: 'Fontainhas heritage quarter',
    city: 'Panaji',
    region: 'Goa, India',
    category: 'Popular attractions',
    description: 'Pastel Portuguese-era houses, small galleries and quiet lanes.',
    image: 'goa',
    lat: 15.4989,
    lng: 73.8278,
    duration: 120,
    cost: 250,
  },
];
const worldPlaces = [
  {
    id: 'amalfi-duomo',
    name: 'Amalfi Cathedral & piazza',
    city: 'Amalfi',
    region: 'Italy',
    category: 'Popular attractions',
    description: 'Explore the cathedral steps, the piazza and the old town lanes.',
    image: 'amalfi',
    lat: 40.634,
    lng: 14.6027,
    duration: 120,
    cost: 18,
  },
  {
    id: 'amalfi-atrani',
    name: 'Atrani harbour walk',
    city: 'Amalfi Coast',
    region: 'Italy',
    category: 'Hidden gems',
    description: 'A small coastal village just around the headland from Amalfi.',
    image: 'amalfi',
    lat: 40.6355,
    lng: 14.6084,
    duration: 120,
    cost: 0,
  },
  {
    id: 'paros-naoussa',
    name: 'Naoussa harbour',
    city: 'Paros',
    region: 'Greece',
    category: 'Popular attractions',
    description: 'Whitewashed lanes and a lively fishing harbour at golden hour.',
    image: 'greece',
    lat: 37.1237,
    lng: 25.2371,
    duration: 120,
    cost: 0,
  },
  {
    id: 'paros-food',
    name: 'Village taverna lunch',
    city: 'Paros',
    region: 'Greece',
    category: 'Food',
    description: 'Make time for a long lunch of island produce and local dishes.',
    image: 'food',
    lat: 37.0851,
    lng: 25.15,
    duration: 90,
    cost: 28,
  },
  {
    id: 'kyoto-fushimi',
    name: 'Fushimi Inari shrine trail',
    city: 'Kyoto',
    region: 'Japan',
    category: 'Popular attractions',
    description: 'Walk the hillside paths beneath thousands of red torii gates.',
    image: 'kyoto',
    lat: 34.9671,
    lng: 135.7727,
    duration: 180,
    cost: 0,
  },
  {
    id: 'kyoto-nishiki',
    name: 'Nishiki Market',
    city: 'Kyoto',
    region: 'Japan',
    category: 'Shopping',
    description: 'Browse a covered market full of kitchenware, snacks and craft.',
    image: 'food',
    lat: 35.005,
    lng: 135.7649,
    duration: 120,
    cost: 25,
  },
  {
    id: 'bali-ubud',
    name: 'Ubud market & food walk',
    city: 'Ubud',
    region: 'Indonesia',
    category: 'Food',
    description: 'Taste local plates and explore the lanes around the market.',
    image: 'bali',
    lat: -8.5069,
    lng: 115.2625,
    duration: 150,
    cost: 18,
  },
  {
    id: 'bali-tegalalang',
    name: 'Tegallalang rice terraces',
    city: 'Ubud',
    region: 'Indonesia',
    category: 'Experiences',
    description: 'A scenic walk through the green terraces north of Ubud.',
    image: 'bali',
    lat: -8.4312,
    lng: 115.2792,
    duration: 150,
    cost: 12,
  },
  {
    id: 'iceland-lagoon',
    name: 'Sky Lagoon',
    city: 'Reykjavik',
    region: 'Iceland',
    category: 'Experiences',
    description: 'A geothermal soak by the Atlantic. Check seasonal entry times.',
    image: 'iceland',
    lat: 64.1152,
    lng: -21.912,
    duration: 180,
    cost: 75,
  },
];

let leafletPromise;
function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  if (leafletPromise) return leafletPromise;
  leafletPromise = new Promise((resolve, reject) => {
    const cssHref = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    if (!document.querySelector(`link[href="${cssHref}"]`)) {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = cssHref;
      document.head.appendChild(css);
    }
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.onload = () => resolve(window.L);
    script.onerror = () => {
      leafletPromise = null;
      reject(new Error('Map library could not load. Check your connection and retry.'));
    };
    document.head.appendChild(script);
  });
  return leafletPromise;
}

function InteractiveMap({ places, selectedIds, regionKey, onMarkerSelect }) {
  const nodeRef = useRef(null),
    mapRef = useRef(null),
    layerRef = useRef(null),
    fitRegionRef = useRef('');
  const [status, setStatus] = useState('loading'),
    [error, setError] = useState('');
  const [mapAttempt, setMapAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    loadLeaflet()
      .then((L) => {
        if (cancelled || !nodeRef.current) return;
        const center = regionKey === 'india' ? [22.8, 78.9] : [28, 28];
        const map = L.map(nodeRef.current, {
          scrollWheelZoom: false,
          minZoom: 2,
          maxZoom: 17,
        }).setView(center, regionKey === 'india' ? 4 : 2);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);
        mapRef.current = map;
        layerRef.current = L.layerGroup().addTo(map);
        fitRegionRef.current = '';
        setStatus('ready');
        setError('');
        window.setTimeout(() => map.invalidateSize(), 100);
      })
      .catch((err) => {
        if (!cancelled) {
          setStatus('error');
          setError(err.message);
        }
      });
    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerRef.current = null;
      }
    };
  }, [mapAttempt, regionKey]);
  useEffect(() => {
    const map = mapRef.current,
      layer = layerRef.current,
      L = window.L;
    if (status !== 'ready' || !map || !layer || !L) return;
    layer.clearLayers();
    const bounds = [];
    places.forEach((place, index) => {
      const chosen = selectedIds.includes(place.id),
        point = [place.lat, place.lng];
      bounds.push(point);
      const icon = L.divIcon({
        className: 'brochure-pin-shell',
        html: `<span class="brochure-pin ${chosen ? 'is-selected' : ''}"><span>${chosen ? '✓' : index + 1}</span></span>`,
        iconSize: [30, 36],
        iconAnchor: [15, 30],
      });
      const marker = L.marker(point, {
        icon,
        title: `${place.name}${chosen ? ', selected for trip' : ''}`,
        alt: place.name,
      }).addTo(layer);
      marker.on('click', () => onMarkerSelect(place.id));
      const popup = document.createElement('div');
      popup.className = 'brochure-map-popup';
      const image = document.createElement('img');
      image.src = photoUrl(place.image, 360);
      image.alt = '';
      const title = document.createElement('b');
      title.textContent = place.name;
      const location = document.createElement('small');
      location.textContent = `${place.city} · ${place.region}`;
      const description = document.createElement('p');
      description.textContent = place.description;
      popup.append(image, title, location, description);
      marker.bindPopup(popup, { maxWidth: 220 });
    });
    if (bounds.length && fitRegionRef.current !== regionKey) {
      map.fitBounds(L.latLngBounds(bounds), {
        padding: [32, 32],
        maxZoom: regionKey === 'india' ? 6 : 3,
      });
      fitRegionRef.current = regionKey;
    }
  }, [onMarkerSelect, places, regionKey, selectedIds, status]);
  return (
    <div className="brochure-map-wrap">
      <div
        ref={nodeRef}
        className="brochure-map-canvas"
        aria-label="Interactive OpenStreetMap showing suggested and selected destinations"
      />
      {status === 'loading' && (
        <div className="brochure-map-state" role="status">
          Loading interactive OpenStreetMap…
        </div>
      )}
      {status === 'error' && (
        <div className="brochure-map-state map-error" role="alert">
          <b>Live map unavailable</b>
          <span>{error}</span>
          <button
            type="button"
            onClick={() => {
              leafletPromise = null;
              setStatus('loading');
              setError('');
              setMapAttempt((value) => value + 1);
            }}
          >
            Retry map
          </button>
        </div>
      )}
    </div>
  );
}

function makeSchedule(places) {
  const days = [];
  for (const place of places) {
    let day = days.at(-1);
    const transfer = day && day.city === place.city ? 25 : 0;
    if (!day || day.city !== place.city || day.minutes + transfer + place.duration > 420) {
      day = { city: place.city, region: place.region, items: [], minutes: 0 };
      days.push(day);
    }
    const transit = day.items.length ? 25 : 0;
    day.items.push({ ...place, transit, start: 540 + day.minutes + transit });
    day.minutes += transit + place.duration;
  }
  return days;
}
const clockLabel = (minutes) =>
  `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
const straightLineKm = (a, b) => {
  const rad = (value) => (value * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat),
    dLng = rad(b.lng - a.lng);
  const value =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
};

export default function TravelBrochure({ isIndia, money }) {
  const regionKey = isIndia ? 'india' : 'international';
  const suggested = isIndia ? indiaPlaces : worldPlaces;
  const defaultDraft = {
    title: isIndia ? 'India, at your own pace' : 'A little further away',
    days: 3,
    selectedIds: [],
    customPlaces: [],
  };
  const [drafts, setDrafts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('travora-brochure-drafts') || '{}');
    } catch {
      return {};
    }
  });
  const [saved, setSaved] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('travora-saved-brochures') || '[]');
    } catch {
      return [];
    }
  });
  const [activeSavedId, setActiveSavedId] = useState('');
  const [tab, setTab] = useState('cover'),
    [category, setCategory] = useState('All places'),
    [placeQuery, setPlaceQuery] = useState(''),
    [mapPlaceId, setMapPlaceId] = useState('');
  const [form, setForm] = useState({
    name: '',
    city: '',
    region: '',
    description: '',
    category: 'Experiences',
    lat: '',
    lng: '',
    duration: '90',
    cost: '',
  });
  const [notice, setNotice] = useState(''),
    [formError, setFormError] = useState('');
  const draft = { ...defaultDraft, ...(drafts[regionKey] || {}) };
  const places = [...suggested, ...(draft.customPlaces || [])];
  const selectedPlaces = draft.selectedIds
    .map((id) => places.find((place) => place.id === id))
    .filter(Boolean);
  const schedule = makeSchedule(selectedPlaces);
  const selectedCost = selectedPlaces.reduce((total, place) => total + Number(place.cost || 0), 0);
  const selectedVisitMinutes = selectedPlaces.reduce(
    (total, place) => total + Number(place.duration || 0),
    0,
  );
  const selectedCities = [...new Set(selectedPlaces.map((place) => place.city))];
  const directTransferKm = selectedPlaces
    .slice(1)
    .reduce(
      (total, place, index) =>
        total +
        (selectedPlaces[index].city === place.city
          ? 0
          : straightLineKm(selectedPlaces[index], place)),
      0,
    );
  const selectedPlaceForMap = places.find((place) => place.id === mapPlaceId) || null;

  useEffect(() => {
    localStorage.setItem('travora-brochure-drafts', JSON.stringify(drafts));
  }, [drafts]);
  useEffect(() => {
    localStorage.setItem('travora-saved-brochures', JSON.stringify(saved));
  }, [saved]);
  const updateDraft = (change) =>
    setDrafts((current) => ({
      ...current,
      [regionKey]: {
        ...defaultDraft,
        ...(current[regionKey] || {}),
        ...(typeof change === 'function'
          ? change({ ...defaultDraft, ...(current[regionKey] || {}) })
          : change),
      },
    }));
  const togglePlace = (id) =>
    updateDraft((current) => ({
      selectedIds: current.selectedIds.includes(id)
        ? current.selectedIds.filter((item) => item !== id)
        : [...current.selectedIds, id],
    }));
  const addCustomPlace = (event) => {
    event.preventDefault();
    setFormError('');
    const lat = Number(form.lat),
      lng = Number(form.lng),
      duration = Number(form.duration),
      cost = Number(form.cost || 0);
    if (!form.name.trim() || !form.city.trim() || !form.region.trim()) {
      setFormError('Add a place name, city and location.');
      return;
    }
    if (
      !Number.isFinite(lat) ||
      lat < -90 ||
      lat > 90 ||
      !Number.isFinite(lng) ||
      lng < -180 ||
      lng > 180
    ) {
      setFormError('Enter valid latitude and longitude so the place can appear on the map.');
      return;
    }
    if (
      !Number.isFinite(duration) ||
      duration < 15 ||
      duration > 420 ||
      !Number.isFinite(cost) ||
      cost < 0
    ) {
      setFormError('Check the visit duration and estimated cost.');
      return;
    }
    const place = {
      id: `custom-${Date.now()}`,
      name: form.name.trim(),
      city: form.city.trim(),
      region: form.region.trim(),
      category: form.category,
      description: form.description.trim() || 'A place you added to your personal brochure.',
      image: isIndia ? 'himachal' : 'island',
      lat,
      lng,
      duration,
      cost,
    };
    updateDraft((current) => ({
      customPlaces: [...current.customPlaces, place],
      selectedIds: [...new Set([...current.selectedIds, place.id])],
    }));
    setForm({
      name: '',
      city: '',
      region: '',
      description: '',
      category: 'Experiences',
      lat: '',
      lng: '',
      duration: '90',
      cost: '',
    });
    setNotice(`${place.name} added and included in your itinerary.`);
  };
  const removeCustomPlace = (id) =>
    updateDraft((current) => ({
      customPlaces: current.customPlaces.filter((place) => place.id !== id),
      selectedIds: current.selectedIds.filter((selected) => selected !== id),
    }));
  const saveBrochure = () => {
    const id = saved.some((item) => item.id === activeSavedId && item.regionKey === regionKey)
      ? activeSavedId
      : `brochure-${Date.now()}`;
    const item = {
      id,
      regionKey,
      title: draft.title.trim() || defaultDraft.title,
      days: draft.days,
      selectedIds: [...draft.selectedIds],
      customPlaces: [...draft.customPlaces],
      updatedAt: new Date().toISOString(),
    };
    setSaved((current) => [item, ...current.filter((entry) => entry.id !== id)]);
    setActiveSavedId(id);
    setNotice('Brochure saved on this device.');
  };
  const startNewBrochure = () => {
    setActiveSavedId('');
    setDrafts((current) => ({ ...current, [regionKey]: { ...defaultDraft } }));
    setPlaceQuery('');
    setCategory('All places');
    setTab('cover');
    setNotice('Started a fresh brochure.');
  };
  const openSaved = (item) => {
    setDrafts((current) => ({
      ...current,
      [item.regionKey]: {
        title: item.title,
        days: item.days,
        selectedIds: item.selectedIds,
        customPlaces: item.customPlaces,
      },
    }));
    setActiveSavedId(item.id);
    setCategory('All places');
    setTab('cover');
    setNotice(`Opened “${item.title}” for editing.`);
  };
  const exportPdf = () => window.print();
  const filteredPlaces = places.filter(
    (place) =>
      (category === 'All places' || place.category === category) &&
      `${place.name} ${place.city} ${place.region} ${place.description}`
        .toLowerCase()
        .includes(placeQuery.toLowerCase()),
  );
  const requiredDays = schedule.length;
  const needsMoreDays = requiredDays > Number(draft.days);
  const cityWarning = selectedCities.length > 1;

  return (
    <section className="section wrap page-section brochure-page">
      <div className="brochure-heading">
        <div>
          <span className="eyebrow">YOUR TRAVEL STORY, MADE PERSONAL</span>
          <h1 className="page-title">
            A brochure that <i>goes your way.</i>
          </h1>
          <p className="page-lead">
            Pick the places you actually want to see. Your map, daily plan and budget follow your
            choices.
          </p>
        </div>
        <div className="brochure-actions">
          <button type="button" className="button white" onClick={startNewBrochure}>
            New brochure
          </button>
          <button type="button" className="button blue" onClick={saveBrochure}>
            Save brochure
          </button>
          <button type="button" className="button teal" onClick={exportPdf}>
            Export PDF
          </button>
        </div>
      </div>
      <div className="brochure-saved-row">
        <label>
          Saved brochures
          <select
            aria-label="Open a saved brochure"
            value=""
            onChange={(event) => {
              const item = saved.find((entry) => entry.id === event.target.value);
              if (item) openSaved(item);
            }}
          >
            <option value="">
              {saved.some((item) => item.regionKey === regionKey)
                ? 'Open a saved brochure…'
                : 'No saved brochures in this region'}
            </option>
            {saved
              .filter((item) => item.regionKey === regionKey)
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
          </select>
        </label>
        <span>{notice || 'Draft changes save automatically on this device.'}</span>
      </div>
      <div className="brochure-tabs" role="tablist" aria-label="Travel brochure sections">
        {[
          ['cover', 'Cover'],
          ['places', 'Choose places'],
          ['itinerary', 'Itinerary'],
          ['budget', 'Budget & tips'],
          ['map', 'Map'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? 'active' : ''}
            onClick={() => {
              setTab(id);
              setNotice('');
            }}
          >
            {label}
            {id === 'places' && <span>{selectedPlaces.length}</span>}
          </button>
        ))}
      </div>

      {tab === 'cover' && (
        <div className="brochure-cover-page">
          <div
            className="brochure-cover"
            style={{
              backgroundImage: `linear-gradient(90deg,rgba(41,35,43,.78),rgba(41,35,43,.18)),url("${photoUrl(suggested[0].image, 1600)}")`,
            }}
          >
            <span>PERSONAL TRAVEL EDITION · {isIndia ? 'INDIA' : 'WORLDWIDE'}</span>
            <label htmlFor="brochure-title">Give your brochure a title</label>
            <input
              id="brochure-title"
              value={draft.title}
              onChange={(event) => updateDraft({ title: event.target.value })}
            />
            <p>
              A thoughtful little guide to the places, flavours and moments you want to remember.
            </p>
            <button type="button" className="button white" onClick={() => setTab('places')}>
              Choose your places ↗
            </button>
          </div>
          <div className="brochure-intro-grid">
            <article>
              <span className="eyebrow">A NOTE BEFORE YOU GO</span>
              <h2>
                {isIndia
                  ? 'From river mornings to mountain air.'
                  : 'Make room for a little wonder.'}
              </h2>
              <p>
                {isIndia
                  ? 'Explore heritage, local food and slower days across India. Build your own shortlist and let it shape the trip.'
                  : 'A few carefully chosen stops can make a journey feel like yours. Browse the ideas, keep what feels right and leave space for the unexpected.'}
              </p>
            </article>
            <div className="brochure-cover-stats">
              <span>
                <b>{places.length}</b> suggested places
              </span>
              <span>
                <b>{selectedPlaces.length}</b> in your trip
              </span>
              <span>
                <b>{draft.days}</b> trip days
              </span>
            </div>
          </div>
          <div className="brochure-mini-gallery">
            {places.slice(0, 3).map((place) => (
              <figure key={place.id}>
                <img src={photoUrl(place.image, 600)} alt={place.name} loading="lazy" />
                <figcaption>
                  {place.name}
                  <small>{place.region}</small>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      )}

      {tab === 'places' && (
        <div className="brochure-places-page">
          <div className="brochure-stats">
            <span>
              <b>{selectedPlaces.length}</b> selected
            </span>
            <span>
              <b>{(selectedVisitMinutes / 60).toFixed(1)}h</b> visiting time
            </span>
            <span>
              <b>{money(selectedCost)}</b> estimate / person
            </span>
            <label>
              Trip length
              <select
                value={draft.days}
                onChange={(event) => updateDraft({ days: Number(event.target.value) })}
              >
                {[1, 2, 3, 4, 5, 6, 7, 10, 14].map((days) => (
                  <option key={days} value={days}>
                    {days} {days === 1 ? 'day' : 'days'}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="brochure-discovery-tools">
            <div
              className="brochure-category-tabs"
              role="group"
              aria-label="Filter places by category"
            >
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={category === item ? 'active' : ''}
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <label className="brochure-place-search">
              Search suggestions
              <input
                type="search"
                value={placeQuery}
                onChange={(event) => setPlaceQuery(event.target.value)}
                placeholder="Place, city or region"
              />
            </label>
          </div>
          <div className="brochure-place-grid">
            {filteredPlaces.map((place) => {
              const checked = draft.selectedIds.includes(place.id);
              return (
                <article
                  key={place.id}
                  className={`brochure-place-card ${checked ? 'is-included' : ''}`}
                >
                  <div className="brochure-place-image">
                    <img src={photoUrl(place.image, 760)} alt={place.name} loading="lazy" />
                    <span>{place.category}</span>
                  </div>
                  <div className="brochure-place-copy">
                    <small>
                      {place.city} · {place.region}
                    </small>
                    <h2>{place.name}</h2>
                    <p>{place.description}</p>
                    <div className="brochure-place-meta">
                      <span>◷ {place.duration} min</span>
                      <b>{money(place.cost)}</b>
                    </div>
                    <label className="brochure-include">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePlace(place.id)}
                      />
                      <span>Include in My Trip</span>
                    </label>
                    {place.id.startsWith('custom-') && (
                      <button
                        type="button"
                        className="brochure-remove"
                        onClick={() => removeCustomPlace(place.id)}
                      >
                        Remove destination
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
            {filteredPlaces.length === 0 && (
              <p className="brochure-empty">No places in this category yet.</p>
            )}
          </div>
          <form className="brochure-add-form" onSubmit={addCustomPlace}>
            <div className="brochure-add-heading">
              <span className="eyebrow">MAKE IT YOURS</span>
              <h2>Add a destination</h2>
              <p>Add a name and coordinates so it can appear as a real marker on the live map.</p>
            </div>
            <label>
              Place name
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. a favourite viewpoint"
              />
            </label>
            <label>
              City
              <input
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="City or town"
              />
            </label>
            <label>
              State / country
              <input
                required
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
                placeholder="Region"
              />
            </label>
            <label>
              Category
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {categories.slice(1).map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="add-wide">
              Short description
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="What would you like to remember about it?"
              />
            </label>
            <label>
              Latitude
              <input
                required
                type="number"
                min="-90"
                max="90"
                step="any"
                value={form.lat}
                onChange={(e) => setForm({ ...form, lat: e.target.value })}
                placeholder="26.9124"
              />
            </label>
            <label>
              Longitude
              <input
                required
                type="number"
                min="-180"
                max="180"
                step="any"
                value={form.lng}
                onChange={(e) => setForm({ ...form, lng: e.target.value })}
                placeholder="75.7873"
              />
            </label>
            <label>
              Visit time (minutes)
              <input
                required
                type="number"
                min="15"
                max="420"
                step="15"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
              />
            </label>
            <label>
              Estimated spend
              <input
                type="number"
                min="0"
                value={form.cost}
                onChange={(e) => setForm({ ...form, cost: e.target.value })}
                placeholder={isIndia ? '₹0' : '$0'}
              />
            </label>
            <button type="submit" className="button teal">
              ＋ Add & include in trip
            </button>
            {formError && (
              <p className="form-error add-wide" role="alert">
                {formError}
              </p>
            )}
          </form>
        </div>
      )}

      {tab === 'itinerary' && (
        <div className="brochure-itinerary-page">
          <div className="brochure-itinerary-head">
            <div>
              <span className="eyebrow">BUILT FROM YOUR PICKS</span>
              <h2>
                {selectedPlaces.length
                  ? `${selectedPlaces.length} places, ${requiredDays} ${requiredDays === 1 ? 'day' : 'days'} to explore.`
                  : 'Your itinerary starts with a place.'}
              </h2>
              <p>
                Only checked destinations appear here. Visit times are planning estimates; opening
                times and live routing are not connected.
              </p>
            </div>
            <button type="button" className="button teal" onClick={() => setTab('places')}>
              Edit selections
            </button>
          </div>
          {needsMoreDays && (
            <p className="brochure-warning" role="alert">
              Your picks need about {requiredDays} days at a 7-hour visit pace, but your brochure is
              set to {draft.days}. Add days or deselect a few places.
            </p>
          )}
          {cityWarning && (
            <p className="brochure-note" role="status">
              Your selected stops span {selectedCities.length} cities and about{' '}
              {Math.round(directTransferKm)} km straight-line between consecutive city stops. Actual
              route distance and inter-city travel time are not included.
            </p>
          )}
          {selectedPlaces.length === 0 ? (
            <div className="brochure-empty">
              <b>No destinations selected yet.</b>
              <span>Choose places to generate a day-wise plan.</span>
              <button type="button" className="button blue" onClick={() => setTab('places')}>
                Choose places
              </button>
            </div>
          ) : (
            <div className="brochure-days">
              {schedule.map((day, index) => (
                <section className="brochure-day" key={`${day.city}-${index}`}>
                  <header>
                    <span>DAY {String(index + 1).padStart(2, '0')}</span>
                    <div>
                      <h3>{day.city}</h3>
                      <small>
                        {day.region} · {Math.floor(day.minutes / 60)}h{' '}
                        {day.minutes % 60 ? `${day.minutes % 60}m` : ''} estimated on-site time
                      </small>
                    </div>
                  </header>
                  <div className="brochure-day-items">
                    {day.items.map((item) => (
                      <article key={item.id}>
                        <time>{clockLabel(item.start)}</time>
                        <div>
                          <b>{item.name}</b>
                          <small>
                            {item.category} · {item.duration} min visit
                            {item.transit ? ` · about ${item.transit} min local transfer` : ''}
                          </small>
                        </div>
                        <strong>{money(item.cost)}</strong>
                      </article>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'budget' && (
        <div className="brochure-budget-page">
          <div className="brochure-budget-hero">
            <span className="eyebrow">A CLEARER LITTLE PLAN</span>
            <h2>
              {selectedPlaces.length
                ? `${money(selectedCost)} estimated for your selected stops`
                : 'Your budget will take shape as you choose.'}
            </h2>
            <p>
              Indicative per-person on-ground estimates from your selected places. Transport between
              cities, stays and personal shopping are not included.
            </p>
            <div className="brochure-budget-meter">
              <i
                style={{
                  width: `${Math.min(selectedCost ? 100 : 0, (selectedCost / (isIndia ? 8000 : 400)) * 100)}%`,
                }}
              />
            </div>
            <small>
              {selectedPlaces.length} of {places.length} suggested destinations included
            </small>
          </div>
          <div className="brochure-tips-grid">
            <article>
              <span>01</span>
              <h3>Keep the day breathable</h3>
              <p>Plan no more than about seven hours of visits, before meals and transfers.</p>
            </article>
            <article>
              <span>02</span>
              <h3>Check local timings</h3>
              <p>Opening hours and seasonal access can change. Verify before you set off.</p>
            </article>
            <article>
              <span>03</span>
              <h3>Leave transfer room</h3>
              <p>These estimates don’t include inter-city journeys or live traffic routing.</p>
            </article>
            <article>
              <span>04</span>
              <h3>Bring a little flexibility</h3>
              <p>Use the saved brochure as a working plan and update it as you learn more.</p>
            </article>
          </div>
          <div className="brochure-budget-table">
            <h3>Selected place estimates</h3>
            {selectedPlaces.length ? (
              selectedPlaces.map((place) => (
                <div key={place.id}>
                  <span>
                    {place.name}
                    <small>{place.city}</small>
                  </span>
                  <b>{money(place.cost)}</b>
                </div>
              ))
            ) : (
              <p>No selected places to estimate yet.</p>
            )}
          </div>
        </div>
      )}

      {tab === 'map' && (
        <div className="brochure-map-page">
          <div className="brochure-map-heading">
            <div>
              <span className="eyebrow">EVERY PICK, ON THE MAP</span>
              <h2>
                Your places, <i>in context.</i>
              </h2>
              <p>
                Coral markers are in your trip. Blue markers are suggestions. Select a marker to see
                its photo and details.
              </p>
            </div>
            <div className="brochure-map-legend">
              <span>
                <i className="selected-dot" /> Selected · {selectedPlaces.length}
              </span>
              <span>
                <i /> Suggested · {places.length - selectedPlaces.length}
              </span>
            </div>
          </div>
          <InteractiveMap
            places={places}
            selectedIds={draft.selectedIds}
            regionKey={regionKey}
            onMarkerSelect={setMapPlaceId}
          />
          {selectedPlaceForMap && (
            <article className="brochure-map-selected">
              <img src={photoUrl(selectedPlaceForMap.image, 480)} alt={selectedPlaceForMap.name} />
              <div>
                <span className="eyebrow">{selectedPlaceForMap.category}</span>
                <h3>{selectedPlaceForMap.name}</h3>
                <p>{selectedPlaceForMap.description}</p>
                <small>
                  {selectedPlaceForMap.city} · {selectedPlaceForMap.region}
                </small>
              </div>
              <label>
                <input
                  type="checkbox"
                  checked={draft.selectedIds.includes(selectedPlaceForMap.id)}
                  onChange={() => togglePlace(selectedPlaceForMap.id)}
                />{' '}
                Include in My Trip
              </label>
            </article>
          )}
          <p className="brochure-map-credit">
            Live map tiles by OpenStreetMap contributors. The map needs an internet connection; no
            API key is used.{' '}
            <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noreferrer">
              Report a map issue
            </a>
            .
          </p>
        </div>
      )}

      <div className="brochure-bottom-actions">
        <span>
          {selectedPlaces.length} selected · {requiredDays} itinerary{' '}
          {requiredDays === 1 ? 'day' : 'days'} · {money(selectedCost)} estimated
        </span>
        <div>
          <button type="button" className="button white" onClick={() => setTab('places')}>
            Edit places
          </button>
          <button type="button" className="button blue" onClick={saveBrochure}>
            Save changes
          </button>
        </div>
      </div>
      <div className="brochure-print-sheet">
        <header>
          <img src={photoUrl(suggested[0].image, 1400)} alt="" />
          <span>TRAVORA · PLAN • EXPLORE • TRAVEL</span>
          <h1>{draft.title}</h1>
          <p>
            {isIndia
              ? 'A personal India travel brochure'
              : 'A personal international travel brochure'}
          </p>
        </header>
        <section>
          <h2>Destination introduction</h2>
          <p>
            {isIndia
              ? 'A personalised guide to Indian places, local food, heritage and experiences.'
              : 'A personalised guide to carefully chosen cities, local flavours and travel experiences.'}
          </p>
          <p>
            {places.length} suggested destinations · {selectedPlaces.length} selected · {draft.days}{' '}
            planned days
          </p>
        </section>
        <section>
          <h2>Places in this brochure</h2>
          {categories.slice(1).map((item) => {
            const group = places.filter((place) => place.category === item);
            return group.length ? (
              <div key={item}>
                <h3>{item}</h3>
                <ul>
                  {group.map((place) => (
                    <li key={place.id}>
                      <b>{place.name}</b> — {place.city}, {place.region}. {place.description}{' '}
                      {draft.selectedIds.includes(place.id)
                        ? 'Included in My Trip.'
                        : 'Not selected.'}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null;
          })}
        </section>
        <section>
          <h2>Your selected itinerary</h2>
          {schedule.length ? (
            schedule.map((day, index) => (
              <div key={`${day.city}-${index}`}>
                <h3>
                  Day {index + 1}: {day.city}
                </h3>
                <ul className="brochure-print-itinerary">
                  {day.items.map((item) => (
                    <li key={item.id}>
                      <img src={photoUrl(item.image, 420)} alt="" />
                      <span>
                        {clockLabel(item.start)} · <b>{item.name}</b> · {item.duration} min ·{' '}
                        {money(item.cost)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          ) : (
            <p>No destinations selected yet.</p>
          )}
        </section>
        <section>
          <h2>Map & estimated budget</h2>
          <p>
            Selected locations:{' '}
            {selectedPlaces
              .map((place) => `${place.city} (${place.lat.toFixed(4)}, ${place.lng.toFixed(4)})`)
              .join(' · ') || 'none selected'}
            .
          </p>
          <p>
            Estimated selected-place spend: {money(selectedCost)} per person. Inter-city transfers,
            stays and live routing are not included.
          </p>
        </section>
        <section>
          <h2>Travel tips</h2>
          <ul>
            <li>Check venue opening hours and seasonal access before departure.</li>
            <li>Allow extra time for transfers between different cities.</li>
            <li>Confirm local prices and transport conditions close to your trip.</li>
          </ul>
        </section>
        <footer>
          Prepared with TRAVORA · Current selections and itinerary shown at export time.
        </footer>
      </div>
    </section>
  );
}
