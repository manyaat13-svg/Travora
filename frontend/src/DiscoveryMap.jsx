import { useEffect, useMemo, useState } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getOsrmRoute, isSamePlace, validMapLocation } from './OpenMapServices.js';

const markerIcon = (selected) =>
  L.divIcon({
    className: 'travora-map-marker-shell',
    html: `<span class="travora-map-marker ${selected ? 'is-selected' : ''}"><i>${selected ? '✓' : '⌖'}</i></span>`,
    iconSize: [34, 42],
    iconAnchor: [17, 38],
    popupAnchor: [0, -34],
  });

function FitPlaces({ places, destinationLocation }) {
  const map = useMap();
  useEffect(() => {
    const located = places.filter((place) => validMapLocation(place.location));
    if (validMapLocation(destinationLocation?.location)) located.push({ location: destinationLocation.location });
    if (located.length > 1) {
      map.fitBounds(
        located.map((place) => [place.location.lat, place.location.lng]),
        { padding: [28, 28], maxZoom: 14, animate: false },
      );
    } else if (located.length === 1) {
      map.setView([located[0].location.lat, located[0].location.lng], 13, { animate: false });
    }
  }, [destinationLocation, map, places]);
  return null;
}

function FocusLocation({ location, focusVersion }) {
  const map = useMap();
  useEffect(() => {
    if (validMapLocation(location)) map.setView([location.lat, location.lng], 15, { animate: false });
  }, [focusVersion, location, map]);
  return null;
}

export default function DiscoveryMap({
  places,
  selectedPlaces,
  destinationLocation,
  focusedLocation,
  focusVersion,
  onFocusPlace,
  onTogglePlace,
  onLocateDestination,
  destinationStatus,
  destinationError,
  onGeocodePlaces,
  geocodeStatus,
  geocodeMessage,
  showControls = true,
}) {
  const [routeState, setRouteState] = useState(null);
  const [tileError, setTileError] = useState(false);
  const allPlaces = useMemo(() => {
    const combined = [...places];
    selectedPlaces.forEach((place) => {
      if (!combined.some((candidate) => isSamePlace(candidate, place))) combined.push(place);
    });
    return combined;
  }, [places, selectedPlaces]);
  const locatedPlaces = useMemo(
    () =>
      allPlaces.filter(
        (place) => validMapLocation(place.location),
      ),
    [allPlaces],
  );
  const missingCount = allPlaces.filter((place) => !validMapLocation(place.location)).length;
  const isSelected = (place) => selectedPlaces.some((selected) => isSamePlace(selected, place));
  const routeStops = useMemo(
    () => selectedPlaces.filter((place) => validMapLocation(place.location)),
    [selectedPlaces],
  );
  const routeKey = JSON.stringify(
    routeStops.map((place) => [place.location.lat, place.location.lng]),
  );

  useEffect(() => {
    if (routeStops.length < 2) return undefined;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      getOsrmRoute(routeStops)
        .then((result) => {
          if (cancelled) return;
          setRouteState({ key: routeKey, route: result, error: '' });
        })
        .catch((error) => {
          if (cancelled) return;
          setRouteState({
            key: routeKey,
            route: null,
            error: error.message || 'Could not calculate a route.',
          });
        });
    }, 1100);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [routeKey, routeStops]);

  const currentRouteState = routeState?.key === routeKey ? routeState : null;
  const route = currentRouteState?.route || null;
  const routeStatus =
    routeStops.length < 2
      ? 'idle'
      : !currentRouteState
        ? 'loading'
        : currentRouteState.error
          ? 'error'
          : route
            ? 'ready'
            : 'empty';
  const routeError = currentRouteState?.error || '';
  const routePositions = route?.coordinates.map(([lng, lat]) => [lat, lng]) || [];
  const center = validMapLocation(destinationLocation?.location)
    ? [destinationLocation.location.lat, destinationLocation.location.lng]
    : locatedPlaces[0]
      ? [locatedPlaces[0].location.lat, locatedPlaces[0].location.lng]
      : [20, 0];
  const unresolvedSelected = selectedPlaces.some((place) => !validMapLocation(place.location));

  return (
    <div className="open-map-panel">
      {showControls && (
        <div className="open-map-toolbar">
          <button type="button" className="button blue small" onClick={onLocateDestination} disabled={destinationStatus === 'loading'}>
            {destinationStatus === 'loading' ? 'Locating…' : 'Locate destination'}
          </button>
          {missingCount > 0 && (
            <button type="button" className="button white small" onClick={onGeocodePlaces} disabled={geocodeStatus === 'loading'}>
              {geocodeStatus === 'loading' ? 'Finding place coordinates…' : `Locate ${missingCount} place${missingCount === 1 ? '' : 's'}`}
            </button>
          )}
        </div>
      )}
      {destinationLocation?.address && (
        <p className="open-map-feedback" role="status">Map centre: {destinationLocation.address}</p>
      )}
      {destinationError && <p className="open-map-feedback map-feedback-error" role="alert">{destinationError}</p>}
      {geocodeMessage && <p className="open-map-feedback" role={geocodeStatus === 'error' ? 'alert' : 'status'}>{geocodeMessage}</p>}
      <MapContainer center={center} zoom={locatedPlaces.length ? 11 : 2} scrollWheelZoom={false} className="discovery-map-canvas">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          eventHandlers={{ tileerror: () => setTileError(true), tileload: () => setTileError(false) }}
        />
        <FitPlaces places={allPlaces} destinationLocation={destinationLocation} />
        <FocusLocation location={focusedLocation} focusVersion={focusVersion} />
        {locatedPlaces.map((place) => {
          const selected = isSelected(place);
          return (
            <Marker
              key={`${place.id}-${place.location.lat.toFixed(6)}-${place.location.lng.toFixed(6)}`}
              position={[place.location.lat, place.location.lng]}
              icon={markerIcon(selected)}
              eventHandlers={{ click: () => onFocusPlace?.(place.location) }}
            >
              <Popup>
                <div className="open-map-popup">
                  <b>{place.name}</b>
                  <small>{place.category} · {place.address || place.city}</small>
                  {place.openingHours && <small>Listed hours: {place.openingHours} · verify with venue</small>}
                  {place.rating !== null && place.rating !== undefined && <small>★ {place.rating.toFixed(1)} rating</small>}
                  <button type="button" onClick={() => onTogglePlace(place)}>
                    {selected ? 'Remove from My Trip' : 'Include in My Trip'}
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
        {validMapLocation(destinationLocation?.location) && (
          <Marker
            position={[destinationLocation.location.lat, destinationLocation.location.lng]}
            icon={markerIcon(false)}
          >
            <Popup><b>Trip destination</b><br />{destinationLocation.address}</Popup>
          </Marker>
        )}
        {routePositions.length > 1 && <Polyline positions={routePositions} pathOptions={{ color: '#e84b55', weight: 5, opacity: 0.86 }} />}
      </MapContainer>
      <div className="open-map-attribution">
        Map tiles © OpenStreetMap contributors · Geocoding © <a href="https://nominatim.openstreetmap.org/" target="_blank" rel="noreferrer">Nominatim</a>
      </div>
      {tileError && <p className="open-map-feedback map-feedback-error" role="alert">Some map tiles could not load. Check your connection and try again.</p>}
      {routeStatus === 'loading' && <p className="open-map-feedback" role="status">Calculating a road route…</p>}
      {routeStatus === 'ready' && route && (
        <p className="open-map-feedback" role="status">
          OSRM road route · {(route.distanceMeters / 1000).toFixed(1)} km · {Math.round(route.durationSeconds / 60)} min
          {route.limited ? ' · first 25 selected stops' : ''} · <a href="https://project-osrm.org/" target="_blank" rel="noreferrer">OSRM</a>
        </p>
      )}
      {routeStatus === 'empty' && <p className="open-map-feedback">No road route was found between these places.</p>}
      {routeStatus === 'error' && <p className="open-map-feedback map-feedback-error" role="alert">{routeError}</p>}
      {showControls && unresolvedSelected && <p className="open-map-feedback">Some selected sample places need coordinates. Use “Locate places” to geocode them.</p>}
    </div>
  );
}
