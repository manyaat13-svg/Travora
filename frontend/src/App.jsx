import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import DiscoveryMap from './DiscoveryMap.jsx';
import {
  geocodeWithNominatim,
  isSamePlace,
  searchNominatimLocations,
  validMapLocation,
} from './OpenMapServices.js';
import { buildItinerary, calculateBudget } from './tripPlanning.js';
import TripCountdown from './TripCountdown.jsx';
import TripCompanion from './TripCompanion.jsx';
import TripJournal from './TripJournal.jsx';
import { createTripId, readTripSnapshots, saveTripSnapshot } from './tripStorage.js';
import './App.css';

const TravelBrochure = lazy(() => import('./Brochure.jsx'));

const photos = {
  amalfi: 'photo-1533587851505-d119e13fa0d7',
  bali: 'photo-1537996194471-e657df975ab4',
  alps: 'photo-1531366936337-7c912a4589a7',
  kyoto: 'photo-1493976040374-85c8e12f0c0e',
  coast: 'photo-1516483638261-f4dbaf036963',
  greece: 'photo-1533105079780-92b9be482077',
  island: 'photo-1500375592092-40eb2168fd21',
  iceland: 'photo-1476610182048-b716b8518aae',
  food: 'photo-1517248135467-4c7edcad34c4',
  city: 'photo-1519501025264-65ba15a82390',
  jaipur: 'photo-1599661046827-dacff0c0f09a',
  varanasi: 'https://blogvaranasi.com/storage/pages/CxaFYDFuK7f0cYJK6F7G74OuTa0rgUBAeZvs0O23.webp',
  kerala: 'photo-1602216056096-3b40cc0c9944',
  ladakh: 'photo-1626621341517-bbf3d9990a23',
  goa: 'photo-1512343879784-a960bf40e7f2',
  himachal: 'https://realhimachal.in/wp-content/uploads/2025/07/Manali-1024x576.jpg',
  hike: 'photo-1464822759023-fed622ff2c3b',
  hotel: 'photo-1571896349842-33c89424de2d',
};
const img = (key, width = 1000) =>
  photos[key].startsWith('https://')
    ? photos[key]
    : `https://images.unsplash.com/${photos[key]}?auto=format&fit=crop&w=${width}&q=76`;
const tours = [
  {
    id: 1,
    name: 'Amalfi, at your own pace',
    destinationType: 'Beaches',
    hiddenGem: true,
    place: 'Amalfi Coast, Italy',
    type: 'Coastal',
    mood: 'Sun & Sea',
    days: 5,
    price: 1240,
    rating: 4.96,
    image: 'amalfi',
    route: 'Positano · Amalfi · Ravello',
    blurb: 'Lemon groves, hidden coves and long lunches above the sea.',
  },
  {
    id: 2,
    name: 'Blue doors & island days',
    destinationType: 'Beaches',
    hiddenGem: false,
    place: 'Cyclades, Greece',
    type: 'Island Hopping',
    mood: 'Sun & Sea',
    days: 7,
    price: 1680,
    rating: 4.91,
    image: 'greece',
    route: 'Paros · Naxos · Santorini',
    blurb: 'Island-hop between whitewashed villages and clear blue water.',
  },
  {
    id: 3,
    name: 'A softer side of the Alps',
    destinationType: 'Mountains',
    hiddenGem: false,
    place: 'Swiss Alps, Switzerland',
    type: 'Alpine',
    mood: 'Alpine Escape',
    days: 4,
    price: 980,
    rating: 4.89,
    image: 'alps',
    route: 'Lauterbrunnen · Mürren · Wengen',
    blurb: 'Waterfall valleys, mountain railways and fresh-air mornings.',
  },
  {
    id: 4,
    name: 'Kyoto in the golden light',
    destinationType: 'Cities',
    hiddenGem: true,
    place: 'Kyoto, Japan',
    type: 'Cultural',
    mood: 'Cultural Gems',
    days: 4,
    price: 890,
    rating: 4.94,
    image: 'kyoto',
    route: 'Higashiyama · Gion · Arashiyama',
    blurb: 'Temple paths, tiny tea rooms and a slower kind of city break.',
  },
  {
    id: 5,
    name: 'Bali, beyond the beach',
    destinationType: 'Nature',
    hiddenGem: true,
    place: 'Bali, Indonesia',
    type: 'Island Hopping',
    mood: 'Sun & Sea',
    days: 8,
    price: 1490,
    rating: 4.87,
    image: 'bali',
    route: 'Ubud · Sidemen · Uluwatu',
    blurb: 'Rice terraces, local kitchens and a little saltwater reset.',
  },
  {
    id: 6,
    name: 'The wild north',
    destinationType: 'Adventure',
    hiddenGem: false,
    place: 'Iceland',
    type: 'Alpine',
    mood: 'Alpine Escape',
    days: 6,
    price: 1790,
    rating: 4.92,
    image: 'iceland',
    route: 'Akureyri · Mývatn · Goðafoss',
    blurb: 'Big skies, hot springs and the lovely feeling of nowhere else.',
  },
];
const indiaTours = [
  {
    id: 1,
    name: 'Jaipur, in royal colour',
    destinationType: 'Cities',
    hiddenGem: true,
    place: 'Jaipur, Rajasthan',
    type: 'Cultural',
    mood: 'Cultural Gems',
    days: 3,
    price: 18999,
    rating: 4.96,
    image: 'jaipur',
    route: 'Amber Fort · Hawa Mahal · Old City',
    blurb: 'Pink City lanes, grand forts and evenings filled with local flavour.',
  },
  {
    id: 2,
    name: 'Slow days in Kerala',
    destinationType: 'Beaches',
    hiddenGem: false,
    place: 'Alappuzha, Kerala',
    type: 'Coastal',
    mood: 'Sun & Sea',
    days: 5,
    price: 24999,
    rating: 4.91,
    image: 'kerala',
    route: 'Alappuzha · Kumarakom · Marari',
    blurb: 'Palm-lined backwaters, houseboat sunsets and fresh coastal cooking.',
  },
  {
    id: 3,
    name: 'The mountains of Ladakh',
    destinationType: 'Mountains',
    hiddenGem: true,
    place: 'Leh, Ladakh',
    type: 'Alpine',
    mood: 'Alpine Escape',
    days: 6,
    price: 32999,
    rating: 4.89,
    image: 'ladakh',
    route: 'Leh · Nubra Valley · Pangong Lake',
    blurb: 'High mountain passes, quiet monasteries and wide open Himalayan skies.',
  },
  {
    id: 4,
    name: 'Varanasi at first light',
    destinationType: 'Cities',
    hiddenGem: false,
    place: 'Varanasi, Uttar Pradesh',
    type: 'Cultural',
    mood: 'Cultural Gems',
    days: 3,
    price: 14999,
    rating: 4.94,
    image: 'varanasi',
    route: 'Dashashwamedh Ghat · Assi Ghat · Sarnath',
    blurb: 'A sunrise boat ride, riverside old city lanes and timeless traditions.',
  },
  {
    id: 5,
    name: 'Goa, beyond the beach',
    destinationType: 'Beaches',
    hiddenGem: true,
    place: 'Goa',
    type: 'Coastal',
    mood: 'Sun & Sea',
    days: 4,
    price: 21999,
    rating: 4.87,
    image: 'goa',
    route: 'Fontainhas · Anjuna · Palolem',
    blurb: 'Colourful heritage streets, quiet coves and unhurried seaside meals.',
  },
  {
    id: 6,
    name: 'Himachal hill country',
    destinationType: 'Mountains',
    hiddenGem: false,
    place: 'Manali, Himachal Pradesh',
    type: 'Alpine',
    mood: 'Alpine Escape',
    days: 4,
    price: 17999,
    rating: 4.92,
    image: 'himachal',
    route: 'Old Manali · Solang · Naggar',
    blurb: 'Pine trails, mountain cafés and crisp mornings in the Himalayas.',
  },
];
const stays = [
  {
    name: 'Casa Luminosa',
    place: 'Amalfi Coast',
    type: 'Villas',
    price: 245,
    rating: 4.9,
    image: 'hotel',
    amenity: 'Pool · Sea view',
  },
  {
    name: 'The Aegean House',
    place: 'Paros, Greece',
    type: 'Resorts',
    price: 310,
    rating: 4.8,
    image: 'greece',
    amenity: 'Beach · Breakfast',
  },
  {
    name: 'Little Kyoto Inn',
    place: 'Kyoto, Japan',
    type: 'Homestays',
    price: 118,
    rating: 4.9,
    image: 'kyoto',
    amenity: 'Garden · Wi-Fi',
  },
  {
    name: 'Cloudline Lodge',
    place: 'Interlaken, Switzerland',
    type: 'Hotels',
    price: 188,
    rating: 4.7,
    image: 'alps',
    amenity: 'Mountain view · Spa',
  },
  {
    name: 'Palm & Tide',
    place: 'Uluwatu, Bali',
    type: 'Hostels',
    price: 72,
    rating: 4.8,
    image: 'island',
    amenity: 'Surf · Café',
  },
];
const indiaStays = [
  {
    name: 'Haveli Gulab Rai',
    place: 'Jaipur, Rajasthan',
    type: 'Homestays',
    price: 4800,
    rating: 4.9,
    image: 'jaipur',
    amenity: 'Courtyard · Breakfast',
  },
  {
    name: 'Backwater Palm House',
    place: 'Alappuzha, Kerala',
    type: 'Resorts',
    price: 7200,
    rating: 4.8,
    image: 'kerala',
    amenity: 'Canal view · Pool',
  },
  {
    name: 'The Leh Courtyard',
    place: 'Leh, Ladakh',
    type: 'Hotels',
    price: 5600,
    rating: 4.9,
    image: 'ladakh',
    amenity: 'Mountain view · Café',
  },
  {
    name: 'Ganga View Residency',
    place: 'Varanasi, Uttar Pradesh',
    type: 'Hotels',
    price: 3900,
    rating: 4.7,
    image: 'varanasi',
    amenity: 'River view · Wi-Fi',
  },
  {
    name: 'Casa de Palms',
    place: 'Palolem, Goa',
    type: 'Villas',
    price: 6400,
    rating: 4.8,
    image: 'goa',
    amenity: 'Garden · Beach walk',
  },
];
const moods = ['All Moods', 'Sun & Sea', 'Alpine Escape', 'Cultural Gems'];
const categories = ['All Tours', 'Coastal', 'Alpine', 'Cultural', 'Island Hopping'];
const destFilters = [
  'All Places',
  'Beaches',
  'Mountains',
  'Cities',
  'Nature',
  'Adventure',
  'Hidden Gems',
];
const experiences = [
  ['Local Food', 'Market mornings & handmade pasta', 'food'],
  ['Adventure', 'Take the ridge trail', 'hike'],
  ['Cultural', 'A Kyoto tea house afternoon', 'kyoto'],
  ['Markets & Shopping', 'Find your favourite little shop', 'city'],
  ['Events & Festivals', 'A night under island lights', 'greece'],
  ['Hidden Gems', 'The cove locals keep to themselves', 'coast'],
];
const indiaExperiences = [
  ['Local Food', 'A thali and market walk in Jaipur', 'food'],
  ['Adventure', 'Take a trail above Manali', 'hike'],
  ['Cultural', 'Sunrise boat ride on the Ganga', 'varanasi'],
  ['Markets & Shopping', 'Browse Jaipur’s old bazaars', 'jaipur'],
  ['Events & Festivals', 'An evening of music by the ghats', 'varanasi'],
  ['Hidden Gems', 'Find a quiet Kerala backwater', 'kerala'],
];
// Sample discovery records use a stable shape that can be populated by a places API later.
const attractionCatalog = [
  {
    id: 'jaipur-amber-fort', city: 'Jaipur', name: 'Amber Fort', category: 'History',
    description: 'Explore hilltop courtyards, mirrored halls and sweeping views over Maota Lake.',
    duration: '2–3 hours', image: 'jaipur', interests: ['History', 'Culture', 'Photography'],
  },
  {
    id: 'jaipur-hawa-mahal', city: 'Jaipur', name: 'Hawa Mahal', category: 'Culture',
    description: 'See Jaipur’s famous pink façade and its finely carved lattice windows.',
    duration: '1–2 hours', image: 'jaipur', interests: ['Culture', 'History', 'Photography'],
  },
  {
    id: 'jaipur-bazaars', city: 'Jaipur', name: 'Johari Bazaar', category: 'Shopping',
    description: 'Browse colourful lanes known for textiles, jewellery and local crafts.',
    duration: '2 hours', image: 'city', interests: ['Shopping', 'Culture', 'Food'],
  },
  {
    id: 'jaipur-food-walk', city: 'Jaipur', name: 'Old City Food Walk', category: 'Food',
    description: 'Sample kachori, sweets and family-run favourites around the old city.',
    duration: '2–3 hours', image: 'food', interests: ['Food', 'Culture'],
  },
  {
    id: 'paros-naoussa', city: 'Paros', name: 'Naoussa Harbour', category: 'Beaches',
    description: 'Wander a waterfront village of whitewashed lanes, fishing boats and coves.',
    duration: '2–3 hours', image: 'greece', interests: ['Beaches', 'Food', 'Photography'],
  },
  {
    id: 'paros-kolymbithres', city: 'Paros', name: 'Kolymbithres Beach', category: 'Beaches',
    description: 'Relax beside sculpted granite formations and clear, sheltered water.',
    duration: 'Half day', image: 'island', interests: ['Beaches', 'Nature', 'Photography'],
  },
  {
    id: 'paros-parikia', city: 'Paros', name: 'Parikia Old Town', category: 'History',
    description: 'Follow quiet alleys to the old port and the Byzantine church of Panagia Ekatontapiliani.',
    duration: '1–2 hours', image: 'coast', interests: ['History', 'Culture', 'Photography'],
  },
  {
    id: 'athens-acropolis', city: 'Athens', name: 'Acropolis of Athens', category: 'History',
    description: 'Visit the hilltop monuments and take in broad views across the city.',
    duration: '2–3 hours', image: 'city', interests: ['History', 'Culture', 'Photography'],
  },
  {
    id: 'athens-plaka', city: 'Athens', name: 'Plaka Neighbourhood', category: 'Food',
    description: 'Discover leafy lanes, small tavernas and shops beneath the Acropolis.',
    duration: '2–3 hours', image: 'food', interests: ['Food', 'Culture', 'Shopping'],
  },
  {
    id: 'kyoto-fushimi', city: 'Kyoto', name: 'Fushimi Inari Shrine', category: 'Culture',
    description: 'Walk through bright vermilion gates along the forested mountain paths.',
    duration: '2–3 hours', image: 'kyoto', interests: ['Culture', 'Nature', 'Photography'],
  },
  {
    id: 'kyoto-arashiyama', city: 'Kyoto', name: 'Arashiyama Bamboo Grove', category: 'Nature',
    description: 'Take a peaceful walk through towering bamboo near the river district.',
    duration: '1–2 hours', image: 'hike', interests: ['Nature', 'Photography'],
  },
  {
    id: 'goa-palolem', city: 'Goa', name: 'Palolem Beach', category: 'Beaches',
    description: 'Unwind on a crescent-shaped shore lined with palms and calm water.',
    duration: 'Half day', image: 'goa', interests: ['Beaches', 'Nature', 'Photography'],
  },
  {
    id: 'goa-fontainhas', city: 'Goa', name: 'Fontainhas Latin Quarter', category: 'Culture',
    description: 'Explore colourful heritage homes, art-filled corners and quiet cafés.',
    duration: '1–2 hours', image: 'city', interests: ['Culture', 'History', 'Photography'],
  },
  {
    id: 'leh-pangong', city: 'Leh', name: 'Pangong Lake', category: 'Nature',
    description: 'Take in high-altitude mountain scenery around the lake’s changing blue water.',
    duration: 'Full day', image: 'ladakh', interests: ['Nature', 'Adventure', 'Photography'],
  },
  {
    id: 'leh-khardung-la', city: 'Leh', name: 'Khardung La', category: 'Adventure',
    description: 'Travel a dramatic mountain pass with wide views of the Ladakh ranges.',
    duration: 'Half day', image: 'hike', interests: ['Adventure', 'Nature', 'Photography'],
  },
  {
    id: 'varanasi-dashashwamedh', city: 'Varanasi', name: 'Dashashwamedh Ghat', category: 'Culture',
    description: 'Experience the riverfront steps and the rituals that shape the old city’s daily rhythm.',
    duration: '1–2 hours', image: 'varanasi', interests: ['Culture', 'History', 'Photography'],
  },
  {
    id: 'varanasi-sarnath', city: 'Varanasi', name: 'Sarnath', category: 'History',
    description: 'Visit an important Buddhist pilgrimage site with peaceful gardens and historic remains.',
    duration: '2–3 hours', image: 'varanasi', interests: ['History', 'Culture', 'Nature'],
  },
  {
    id: 'alappuzha-backwaters', city: 'Alappuzha', name: 'Alappuzha Backwaters', category: 'Nature',
    description: 'Glide past quiet canals, coconut palms and village life along the waterways.',
    duration: 'Half day', image: 'kerala', interests: ['Nature', 'Photography'],
  },
  {
    id: 'alappuzha-beach', city: 'Alappuzha', name: 'Alappuzha Beach', category: 'Beaches',
    description: 'Take a breezy shoreline walk and watch the evening light over the Arabian Sea.',
    duration: '1–2 hours', image: 'coast', interests: ['Beaches', 'Nature', 'Photography'],
  },
  {
    id: 'manali-solang', city: 'Manali', name: 'Solang Valley', category: 'Adventure',
    description: 'Spend time among open mountain views and seasonal outdoor activities.',
    duration: 'Half day', image: 'hike', interests: ['Adventure', 'Nature', 'Photography'],
  },
  {
    id: 'manali-old-town', city: 'Manali', name: 'Old Manali', category: 'Food',
    description: 'Explore café-lined lanes, small shops and views toward the surrounding peaks.',
    duration: '2 hours', image: 'alps', interests: ['Food', 'Shopping', 'Nature'],
  },
  {
    id: 'amalfi-ravello', city: 'Amalfi Coast', name: 'Ravello Gardens', category: 'Nature',
    description: 'Walk through hillside gardens overlooking the coastline and deep blue water.',
    duration: '2 hours', image: 'amalfi', interests: ['Nature', 'Photography', 'Culture'],
  },
  {
    id: 'bali-ubud', city: 'Bali', name: 'Ubud Rice Terraces', category: 'Nature',
    description: 'Follow footpaths through vivid green terraces and small farming villages.',
    duration: '2–3 hours', image: 'bali', interests: ['Nature', 'Photography', 'Culture'],
  },
  {
    id: 'iceland-godafoss', city: 'Iceland', name: 'Goðafoss Waterfall', category: 'Nature',
    description: 'See a broad waterfall framed by rugged northern Iceland scenery.',
    duration: '1–2 hours', image: 'iceland', interests: ['Nature', 'Adventure', 'Photography'],
  },
];
const attractionCoordinates = {
  'jaipur-amber-fort': [26.9855, 75.8513],
  'jaipur-hawa-mahal': [26.9239, 75.8267],
  'jaipur-bazaars': [26.9209, 75.8267],
  'jaipur-food-walk': [26.9209, 75.8267],
  'paros-naoussa': [37.1203, 25.2367],
  'paros-kolymbithres': [37.1174, 25.2257],
  'paros-parikia': [37.0852, 25.1502],
  'athens-acropolis': [37.9715, 23.7257],
  'athens-plaka': [37.9728, 23.7291],
  'kyoto-fushimi': [34.9671, 135.7727],
  'kyoto-arashiyama': [35.0094, 135.6668],
  'goa-palolem': [15.0100, 74.0232],
  'goa-fontainhas': [15.4961, 73.8295],
  'leh-pangong': [33.7595, 78.6674],
  'leh-khardung-la': [34.2783, 77.6041],
  'varanasi-dashashwamedh': [25.3065, 83.0106],
  'varanasi-sarnath': [25.3810, 83.0210],
  'alappuzha-backwaters': [9.4981, 76.3389],
  'alappuzha-beach': [9.4900, 76.3150],
  'manali-solang': [32.3160, 77.1570],
  'manali-old-town': [32.2520, 77.1850],
  'amalfi-ravello': [40.6490, 14.6110],
  'bali-ubud': [-8.4310, 115.2790],
  'iceland-godafoss': [65.6826, -17.5502],
};
const attractionRecords = attractionCatalog.map((place) => {
  const [lat, lng] = attractionCoordinates[place.id] || [];
  return { ...place, location: Number.isFinite(lat) ? { lat, lng } : null };
});
const fallbackAttractions = [
  {
    id: 'local-walk', name: 'Historic Centre Walk', category: 'Culture',
    description: 'Get to know local architecture, everyday neighbourhood life and small landmarks.',
    duration: '1–2 hours', image: 'city', interests: ['Culture', 'History', 'Photography'],
  },
  {
    id: 'local-market', name: 'Market & Food Streets', category: 'Food',
    description: 'Browse a lively local market and pause for regional snacks along the way.',
    duration: '2 hours', image: 'food', interests: ['Food', 'Shopping', 'Culture'],
  },
  {
    id: 'local-outdoors', name: 'Scenic Outdoor Escape', category: 'Nature',
    description: 'Make room for a relaxed outdoor stop and a few memorable views.',
    duration: '2–3 hours', image: 'coast', interests: ['Nature', 'Adventure', 'Photography'],
  },
];
const navItems = [
  ['Discover', 'home'],
  ['Destinations', 'destinations'],
  ['Stays', 'stays'],
  ['Experiences', 'experiences'],
  ['Plan a trip', 'planner'],
  ['Brochure', 'brochure'],
  ['My Trips', 'trips'],
  ['What If?', 'whatif'],
];
const localDate = new Date();
localDate.setMinutes(localDate.getMinutes() - localDate.getTimezoneOffset());
const today = localDate.toISOString().slice(0, 10);
const formatTripTime = (minutes) =>
  `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
const tripInterests = [
  'Nature',
  'Adventure',
  'Food',
  'Culture',
  'Shopping',
  'History',
  'Beaches',
  'Photography',
];
const travelTips = [
  {
    category: 'Local transport',
    icon: '↗',
    forDestination: (destination) =>
      `If you plan to use public transport in ${destination}, check the official operator’s current routes and fares; compare any pass with the rides you expect to take.`,
    general:
      'Check whether your destination offers a public-transport pass, then compare its price with the rides you plan to take.',
  },
  {
    category: 'Best time to go',
    icon: '◷',
    forDestination: (destination) =>
      `For outdoor plans in ${destination}, check the local forecast and seasonal daylight close to your dates.`,
    general:
      'Check the local forecast and seasonal daylight close to your dates before locking in outdoor plans.',
  },
  {
    category: 'Local customs',
    icon: '✦',
    forDestination: (destination) =>
      `Before visiting cultural or religious sites in ${destination}, check each venue’s guidance on dress and etiquette.`,
    general:
      'Before visiting cultural or religious sites, check each venue’s guidance on dress and etiquette.',
  },
  {
    category: 'What to carry',
    icon: '⌑',
    forDestination: (destination) =>
      `Pack comfortable shoes and a light layer for ${destination}; check the forecast and planned terrain before you go.`,
    general:
      'Comfortable shoes and a light layer are useful basics; check the forecast and planned terrain before you pack.',
  },
  {
    category: 'Safety awareness',
    icon: '＋',
    forDestination: (destination) =>
      `Check your government’s current travel advice for ${destination} and save local emergency numbers before departure.`,
    general:
      'Check your government’s current travel advice and save local emergency numbers before departure.',
  },
  {
    category: 'Save a little',
    icon: '◈',
    forDestination: (destination) =>
      `For ${destination}, check whether official attraction passes are available and compare their price with the sights you plan to visit.`,
    general:
      'Check whether official attraction passes are available, then compare their price with the sights you plan to visit.',
  },
];
const getDefaultPlanner = () => ({
  tripId: createTripId(),
  start: localStorage.getItem('travora-region') === 'india' ? 'Delhi' : 'Athens',
  destination: localStorage.getItem('travora-region') === 'india' ? 'Jaipur' : 'Paros',
  date: '',
  returnDate: '',
  arrivalTime: '10:30',
  departureTime: '18:00',
  transport: 'Train',
  travellers: 2,
  budget: '25000',
  interests: [],
  selectedPlaces: [],
  expenses: {},
  placeExpenses: {},
  localEvents: [],
  itineraryOrder: null,
});
const getStoredPlanner = () => {
  try {
    const saved = localStorage.getItem('travora-trip-details');
    if (!saved) return getDefaultPlanner();
    const stored = JSON.parse(saved);
    const defaults = getDefaultPlanner();
    return {
      ...defaults,
      ...stored,
      tripId: typeof stored.tripId === 'string' && stored.tripId ? stored.tripId : defaults.tripId,
      selectedPlaces: Array.isArray(stored.selectedPlaces) ? stored.selectedPlaces : [],
      interests: Array.isArray(stored.interests) ? stored.interests : [],
      expenses: stored.expenses && typeof stored.expenses === 'object' ? stored.expenses : {},
      placeExpenses: stored.placeExpenses && typeof stored.placeExpenses === 'object' ? stored.placeExpenses : {},
      localEvents: Array.isArray(stored.localEvents) ? stored.localEvents : [],
    };
  } catch {
    return getDefaultPlanner();
  }
};

function Photo({ name, alt, className = '', ...props }) {
  const width = props.width || (props.priority ? 1800 : 760);
  const widths = [480, 760, 1120, 1520, 1800];
  const fallback = img('coast', width);
  return (
    <img
      className={className}
      src={img(name, width)}
      srcSet={widths.map((size) => `${img(name, size)} ${size}w`).join(', ')}
      sizes={props.priority ? '100vw' : '(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 32vw'}
      width={width}
      height={Math.round((width * 2) / 3)}
      alt={alt}
      loading={props.priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={props.priority ? 'high' : 'auto'}
      onError={(e) => {
        if (!e.currentTarget.dataset.fallback) {
          e.currentTarget.dataset.fallback = 'true';
          e.currentTarget.src = fallback;
          e.currentTarget.srcset = '';
        }
      }}
    />
  );
}
function App() {
  const [region, setRegion] = useState(() => localStorage.getItem('travora-region') || '');
  const isIndia = region === 'india';
  const money = (amount, maximumFractionDigits = 0) =>
    new Intl.NumberFormat(isIndia ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency: isIndia ? 'INR' : 'USD',
      maximumFractionDigits,
    }).format(amount);
  const activeTours = isIndia ? indiaTours : tours;
  const tripSlides = isIndia
    ? [
        {
          image: 'kerala',
          city: 'Kerala',
          region: 'backwater days',
          country: 'India',
          description: 'Houseboat sunsets and palm-lined canals.',
          route: 'Kochi · Alappuzha · Kumarakom',
        },
        {
          image: 'varanasi',
          city: 'Varanasi',
          region: 'Uttar Pradesh',
          country: 'India',
          description: 'Ganga-side mornings and old-city lanes.',
          route: 'Dashashwamedh Ghat · Assi Ghat · Sarnath',
        },
        {
          image: 'jaipur',
          city: 'Jaipur',
          region: 'Rajasthan',
          country: 'India',
          description: 'Pink City lanes, grand forts and lively bazaars.',
          route: 'Amber Fort · Hawa Mahal · Old City',
        },
        {
          image: 'ladakh',
          city: 'Leh',
          region: 'Ladakh',
          country: 'India',
          description: 'High passes, quiet monasteries and wide skies.',
          route: 'Leh · Nubra Valley · Pangong Lake',
        },
        {
          image: 'goa',
          city: 'Goa',
          region: 'west coast',
          country: 'India',
          description: 'Heritage streets, quiet coves and coastal lunches.',
          route: 'Panjim · Anjuna · Palolem',
        },
      ]
    : [
        {
          image: 'greece',
          city: 'Cyclades',
          region: 'Greece',
          country: 'Greece',
          description: 'Sunlit villages, ferry hops and sea air.',
          route: 'Paros · Naxos · Santorini',
        },
        {
          image: 'amalfi',
          city: 'Amalfi Coast',
          region: 'Italy',
          country: 'Italy',
          description: 'Cliffside towns, lemon groves and long lunches.',
          route: 'Positano · Amalfi · Ravello',
        },
        {
          image: 'bali',
          city: 'Bali',
          region: 'Indonesia',
          country: 'Indonesia',
          description: 'Rice terraces, local kitchens and an island reset.',
          route: 'Ubud · Sidemen · Uluwatu',
        },
        {
          image: 'kyoto',
          city: 'Kyoto',
          region: 'Japan',
          country: 'Japan',
          description: 'Temple paths, tea rooms and a slower city rhythm.',
          route: 'Higashiyama · Gion · Arashiyama',
        },
        {
          image: 'iceland',
          city: 'Iceland',
          region: 'North Atlantic',
          country: 'Iceland',
          description: 'Big skies, hot springs and wild northern roads.',
          route: 'Akureyri · Mývatn · Goðafoss',
        },
      ];
  const tripPhotos = tripSlides.map(({ image }) => image);
  const activeStays = isIndia ? indiaStays : stays;
  const activeExperiences = isIndia ? indiaExperiences : experiences;
  const chooseRegion = (value) => {
    localStorage.setItem('travora-region', value);
    setRegion(value);
    setSlide(0);
    setPreviousSlide(null);
    setTripSlide(0);
    setPreviousTripSlide(null);
    setMood('All Moods');
    setTab('All Tours');
    setSort('Featured');
    setPicked((value === 'india' ? indiaTours : tours)[0]);
    setBudget(value === 'india' ? 50000 : 2500);
    setStayBudget(value === 'india' ? 10000 : 500);
    setQuery('');
    setDestType('All Places');
    setSelectedStop('');
    setStayType('All stays');
    setStayRating(0);
    setStayAmenities([]);
    setExperienceType('All experiences');
    setStayNotice('');
    setPlanner((old) => ({ ...old, start: value === 'india' ? 'Delhi' : 'Athens' }));
  };
  const [page, setPage] = useState(location.hash.slice(1) || 'home');
  const [mobileOpen, setMobileOpen] = useState(false),
    [modal, setModal] = useState('');
  const [slide, setSlide] = useState(0),
    [previousSlide, setPreviousSlide] = useState(null),
    [slideDirection, setSlideDirection] = useState(1),
    [mood, setMood] = useState('All Moods');
  const [tripSlide, setTripSlide] = useState(0),
    [previousTripSlide, setPreviousTripSlide] = useState(null),
    [tripSlideDirection, setTripSlideDirection] = useState(1);
  const tripStory = tripSlides[tripSlide];
  const [tab, setTab] = useState('All Tours'),
    [layout, setLayout] = useState('grid'),
    [sort, setSort] = useState('Featured');
  const [query, setQuery] = useState(''),
    [budget, setBudget] = useState(
      localStorage.getItem('travora-region') === 'india' ? 50000 : 2500,
    ),
    [stayBudget, setStayBudget] = useState(
      localStorage.getItem('travora-region') === 'india' ? 10000 : 500,
    ),
    [wish, setWish] = useState([]);
  const [picked, setPicked] = useState(
      (localStorage.getItem('travora-region') === 'india' ? indiaTours : tours)[0],
    ),
    [lightbox, setLightbox] = useState(null),
    [confirm, setConfirm] = useState(false);
  const [booking, setBooking] = useState({ date: '', guests: 2, transfer: false });
  const [destType, setDestType] = useState('All Places'),
    [selectedStop, setSelectedStop] = useState(''),
    [placeSearch, setPlaceSearch] = useState(''),
    [locationSearchResults, setLocationSearchResults] = useState(null),
    [locationSearchStatus, setLocationSearchStatus] = useState('idle'),
    [locationSearchError, setLocationSearchError] = useState(''),
    [searchRequest, setSearchRequest] = useState(null),
    [focusedPlace, setFocusedPlace] = useState(null),
    [mapFocusKey, setMapFocusKey] = useState(0),
    [placeCategory, setPlaceCategory] = useState('All categories'),
    [placeInterest, setPlaceInterest] = useState('All interests'),
    [customPlaceForm, setCustomPlaceForm] = useState({
      name: '',
      city: '',
      category: 'Attraction',
      description: '',
      durationMinutes: '',
    }),
    [customPlaceStatus, setCustomPlaceStatus] = useState(''),
    [stayType, setStayType] = useState('All stays'),
    [mapMode, setMapMode] = useState(false),
    [guestCount, setGuestCount] = useState(2);
  const [experienceType, setExperienceType] = useState('All experiences'),
    [copyNotice, setCopyNotice] = useState(''),
    [loginNotice, setLoginNotice] = useState(''),
    [scenario, setScenario] = useState('Arrive late'),
    [whatIfDelay, setWhatIfDelay] = useState(60),
    [whatIfPlaceId, setWhatIfPlaceId] = useState(''),
    [whatIfDateShift, setWhatIfDateShift] = useState(1),
    [whatIfPreview, setWhatIfPreview] = useState(null),
    [eventForm, setEventForm] = useState({
      name: '',
      date: '',
      location: '',
      description: '',
      url: '',
    }),
    [eventError, setEventError] = useState(''),
    [tripSaved, setTripSaved] = useState(false),
    [tripError, setTripError] = useState(''),
    [tripSnapshotError, setTripSnapshotError] = useState('');
  const [stayDates, setStayDates] = useState({ checkIn: '', checkOut: '' }),
    [stayRating, setStayRating] = useState(0),
    [stayAmenities, setStayAmenities] = useState([]),
    [stayNotice, setStayNotice] = useState('');
  const budgetOptions = isIndia ? [12000, 25000, 40000] : [1200, 1600, 2000];
  const budgetIsPreset = [isIndia ? 50000 : 2500, ...budgetOptions].includes(budget);
  const [planner, setPlanner] = useState(getStoredPlanner);
  const savedTripRead = readTripSnapshots();
  const tripSnapshots = [
    { tripId: planner.tripId, planner, current: true },
    ...savedTripRead.snapshots
      .filter((snapshot) => snapshot.tripId !== planner.tripId)
      .map((snapshot) => ({ ...snapshot, current: false })),
  ];
  const [travelTipIndex, setTravelTipIndex] = useState(0);
  const searchSequenceRef = useRef(0);
  const [placeLocations, setPlaceLocations] = useState({});
  const [savedDestinationLocation, setDestinationLocation] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('travora-destination-location') || 'null');
      return saved?.destination === planner.destination && validMapLocation(saved.location)
        ? saved
        : null;
    } catch {
      return null;
    }
  });
  const destinationLocation =
    savedDestinationLocation?.destination === planner.destination ? savedDestinationLocation : null;
  const destinationRequestRef = useRef(0);
  const destinationQueryRef = useRef(planner.destination);
  const [destinationLookup, setDestinationLookup] = useState({
    query: planner.destination,
    status: savedDestinationLocation ? 'ready' : 'idle',
    error: '',
  });
  const destinationLookupStatus =
    destinationLookup.query === planner.destination ? destinationLookup.status : 'idle';
  const destinationLookupError =
    destinationLookup.query === planner.destination ? destinationLookup.error : '';
  const [geocodeStatus, setGeocodeStatus] = useState('idle');
  const [geocodeMessage, setGeocodeMessage] = useState('');
  const updatePlanner = (changes) => {
    if (Object.hasOwn(changes, 'destination')) destinationRequestRef.current += 1;
    setPlanner((current) => ({ ...current, ...changes }));
    setTripSaved(false);
    setTripError('');
  };
  const startNewTrip = () => {
    const result = saveTripSnapshot(planner);
    if (!result.ok) {
      setTripSnapshotError(result.error);
      return;
    }
    setTripSnapshotError('');
    setTripSaved(false);
    setTripError('');
    setWhatIfPreview(null);
    setPlanner(getDefaultPlanner());
    route('planner');
  };
  const switchTrip = (snapshot) => {
    if (snapshot.tripId === planner.tripId) return;
    const result = saveTripSnapshot(planner);
    if (!result.ok) {
      setTripSnapshotError(result.error);
      return;
    }
    setTripSnapshotError('');
    setTripSaved(false);
    setTripError('');
    setWhatIfPreview(null);
    setPlanner(snapshot.planner);
    route('trips');
  };

  useEffect(() => {
    if (destinationQueryRef.current === planner.destination) return;
    destinationQueryRef.current = planner.destination;
    destinationRequestRef.current += 1;
  }, [planner.destination]);

  useEffect(() => {
    localStorage.setItem('travora-trip-details', JSON.stringify(planner));
  }, [planner]);

  useEffect(() => {
    if (!searchRequest) return undefined;
    let cancelled = false;
    const { query, id } = searchRequest;
    const timer = window.setTimeout(() => {
      searchNominatimLocations(query)
        .then((results) => {
          if (cancelled || id !== searchSequenceRef.current) return;
          setLocationSearchResults(results);
          setLocationSearchStatus(results.length ? 'ready' : 'empty');
        })
        .catch((error) => {
          if (cancelled || id !== searchSequenceRef.current) return;
          setLocationSearchResults([]);
          setLocationSearchStatus('error');
          setLocationSearchError(error.message || 'Location search failed. Please try again.');
        });
    }, 500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchRequest]);

  useEffect(() => {
    const onHash = () => {
      setPage(location.hash.slice(1) || 'home');
      setMobileOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setModal('');
        setLightbox(null);
      }
      if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && lightbox) {
        e.preventDefault();
        setLightbox((current) => ({
          ...current,
          index:
            (current.index + (e.key === 'ArrowRight' ? 1 : current.items.length - 1)) %
            current.items.length,
        }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);
  useEffect(() => {
    const layer = !region
      ? document.querySelector('.region-dialog')
      : modal
        ? document.querySelector('.dialog')
        : lightbox
          ? document.querySelector('.lightbox')
          : null;
    if (!layer) return undefined;
    const previousFocus = document.activeElement;
    const focusable = [
      ...layer.querySelectorAll(
        'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
      ),
    ];
    focusable[0]?.focus();
    const onTab = (event) => {
      if (event.key !== 'Tab' || focusable.length === 0) return;
      const first = focusable[0],
        last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    layer.addEventListener('keydown', onTab);
    return () => {
      layer.removeEventListener('keydown', onTab);
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [lightbox, modal, region]);
  useEffect(() => {
    if (!region || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setPreviousSlide(slide);
      setSlideDirection(1);
      setSlide((slide + 1) % activeTours.length);
    }, 7500);
    return () => window.clearInterval(timer);
  }, [activeTours, region, slide]);
  useEffect(() => {
    if (previousSlide === null) return undefined;
    const timer = window.setTimeout(() => setPreviousSlide(null), 1250);
    return () => window.clearTimeout(timer);
  }, [previousSlide, slide]);
  useEffect(() => {
    if (
      !region ||
      page !== 'trips' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return undefined;
    const timer = window.setTimeout(() => {
      setPreviousTripSlide(tripSlide);
      setTripSlideDirection(1);
      setTripSlide((tripSlide + 1) % tripPhotos.length);
    }, 6800);
    return () => window.clearTimeout(timer);
  }, [page, region, tripPhotos.length, tripSlide]);
  useEffect(() => {
    if (previousTripSlide === null) return undefined;
    const timer = window.setTimeout(() => setPreviousTripSlide(null), 1050);
    return () => window.clearTimeout(timer);
  }, [previousTripSlide, tripSlide]);
  const filtered = useMemo(() => {
    let list = activeTours.filter(
      (t) =>
        (tab === 'All Tours' || t.type === tab) &&
        (mood === 'All Moods' || t.mood === mood) &&
        t.price <= budget &&
        `${t.name} ${t.place} ${t.type}`.toLowerCase().includes(query.toLowerCase()),
    );
    if (sort === 'Price Low-to-High') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'Top Rated') list = [...list].sort((a, b) => b.rating - a.rating);
    if (sort === 'Shortest Duration') list = [...list].sort((a, b) => a.days - b.days);
    return list;
  }, [activeTours, tab, mood, budget, query, sort]);
  const filteredStays = useMemo(
    () =>
      activeStays.filter((stay) => {
        const textMatch = `${stay.place} ${stay.name}`.toLowerCase().includes(query.toLowerCase());
        const amenityMatch = stayAmenities.every((amenity) => {
          const details = `${stay.amenity} ${stay.place}`.toLowerCase();
          if (amenity === 'Pool') return details.includes('pool');
          if (amenity === 'Sea view')
            return (
              details.includes('sea') || details.includes('beach') || details.includes('coast')
            );
          return details.includes('breakfast');
        });
        return (
          (stayType === 'All stays' || stay.type === stayType) &&
          stay.price <= stayBudget &&
          stay.rating >= stayRating &&
          textMatch &&
          amenityMatch
        );
      }),
    [activeStays, query, stayAmenities, stayBudget, stayRating, stayType],
  );
  const filteredDestinations = useMemo(
    () =>
      activeTours.filter(
        (tour) =>
          (destType === 'All Places' ||
            tour.destinationType === destType ||
            (destType === 'Hidden Gems' && tour.hiddenGem)) &&
          `${tour.name} ${tour.place}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [activeTours, destType, query],
  );
  const destinationAttractions = useMemo(() => {
    const destination = planner.destination.trim();
    const matching = attractionRecords.filter((place) => {
      const city = place.city.toLowerCase();
      const selectedCity = destination.toLowerCase();
      return (
        selectedCity &&
        (city === selectedCity || selectedCity.includes(city) || city.includes(selectedCity))
      );
    });
    if (matching.length) return matching;
    return fallbackAttractions.map((place) => ({
      ...place,
      id: `${destination.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${place.id}`,
      city: destination || 'Your destination',
    }));
  }, [planner.destination]);
  const sampleAttractions = useMemo(
    () =>
      destinationAttractions.map((place) => ({
        ...place,
        source: place.source || 'sample',
        ...(placeLocations[place.id] || {}),
      })),
    [destinationAttractions, placeLocations],
  );
  const availableAttractions = useMemo(
    () =>
      locationSearchStatus === 'ready'
        ? locationSearchResults || []
        : locationSearchStatus === 'idle' && !placeSearch.trim()
          ? sampleAttractions
          : [],
    [locationSearchResults, locationSearchStatus, placeSearch, sampleAttractions],
  );
  const filteredAttractions = useMemo(
    () =>
      availableAttractions.filter((place) => {
        const textMatches =
          locationSearchStatus === 'ready' ||
          `${place.name} ${place.category} ${place.description} ${place.address || ''} ${place.city}`
            .toLowerCase()
            .includes(placeSearch.toLowerCase());
        const categoryMatches =
          placeCategory === 'All categories' || place.category === placeCategory;
        const searchablePlace = `${place.name} ${place.category} ${place.description || ''} ${place.interests?.join(' ') || ''}`.toLowerCase();
        const interestWords = {
          Nature: /nature|park|garden|forest|water|beach|coast|viewpoint|hike|outdoor/,
          Adventure: /adventure|hike|trail|climb|sport|outdoor/,
          Food: /food|restaurant|cafe|coffee|bakery|market|bar|pub/,
          Culture: /culture|historic|history|museum|gallery|temple|church|theatre|attraction/,
          Shopping: /shop|market|mall|bazaar/,
          History: /historic|history|museum|monument|archaeological|castle|fort/,
          Beaches: /beach|coast|water|swim|harbour|harbor/,
          Photography: /view|scenic|nature|landscape|attraction|tourism/,
        };
        const interestFilterMatches =
          placeInterest === 'All interests' ||
          place.interests?.includes(placeInterest) ||
          interestWords[placeInterest]?.test(searchablePlace);
        const preferenceMatches =
          place.source === 'nominatim' ||
          planner.interests.length === 0 ||
          planner.interests.some((interest) => place.interests?.includes(interest));
        return textMatches && categoryMatches && interestFilterMatches && preferenceMatches;
      }),
    [availableAttractions, locationSearchStatus, placeCategory, placeInterest, placeSearch, planner.interests],
  );
  const attractionCategories = useMemo(
    () => [...new Set(availableAttractions.map((place) => place.category))].sort(),
    [availableAttractions],
  );
  const itinerary = useMemo(
    () => buildItinerary(planner.selectedPlaces, planner),
    [planner],
  );
  const travelTipDestination = planner.destination.trim();
  const currentTravelTip = travelTips[travelTipIndex];
  const travelTipText = travelTipDestination
    ? currentTravelTip.forDestination(travelTipDestination)
    : currentTravelTip.general;
  const budgetSummary = useMemo(() => calculateBudget(planner), [planner]);
  const tripEvents = useMemo(
    () =>
      (planner.localEvents || []).filter(
        (item) =>
          !planner.date ||
          !planner.returnDate ||
          (item.date >= planner.date && item.date <= planner.returnDate),
      ),
    [planner.date, planner.localEvents, planner.returnDate],
  );
  const eventsOutsideTrip =
    planner.date && planner.returnDate ? planner.localEvents.length - tripEvents.length : 0;
  const brochurePlaces = useMemo(
    () =>
      [
        ...new Map(
          [...availableAttractions, ...planner.selectedPlaces].map((place) => [place.id, place]),
        ).values(),
      ],
    [availableAttractions, planner.selectedPlaces],
  );
  const locateDestination = async () => {
    if (!planner.destination.trim()) {
      setDestinationLookup({
        query: planner.destination,
        status: 'error',
        error: 'Add a destination in the Trip Planner first.',
      });
      return;
    }
    const requestId = destinationRequestRef.current + 1;
    destinationRequestRef.current = requestId;
    const query = planner.destination.trim();
    setDestinationLookup({ query: planner.destination, status: 'loading', error: '' });
    try {
      const result = await geocodeWithNominatim(query);
      if (requestId !== destinationRequestRef.current) return;
      if (!result || !validMapLocation(result.location)) throw new Error(`Nominatim could not find ${query}.`);
      const saved = { ...result, destination: planner.destination };
      setDestinationLocation(saved);
      let saveError = '';
      try {
        localStorage.setItem('travora-destination-location', JSON.stringify(saved));
      } catch {
        saveError = 'Location found for this session, but could not be saved to browser storage.';
      }
      setDestinationLookup({ query: planner.destination, status: 'ready', error: saveError });
    } catch (error) {
      if (requestId !== destinationRequestRef.current) return;
      setDestinationLookup({
        query: planner.destination,
        status: 'error',
        error: error.message || 'The destination could not be located.',
      });
    }
  };
  const toggleDiscoveryPlace = (place) => {
    setFocusedPlace(place);
    setMapFocusKey((value) => value + 1);
    const matching = planner.selectedPlaces.find((item) => isSamePlace(item, place));
    updatePlanner({
      selectedPlaces: matching
        ? planner.selectedPlaces.filter((item) => !isSamePlace(item, place))
        : [...planner.selectedPlaces, place],
      itineraryOrder: null,
    });
  };
  const selectDiscoveryPlace = (place) => {
    setFocusedPlace(place);
    setMapFocusKey((value) => value + 1);
    if (!planner.selectedPlaces.some((item) => isSamePlace(item, place))) {
      updatePlanner({ selectedPlaces: [...planner.selectedPlaces, place], itineraryOrder: null });
    }
  };
  const moveTripPlace = (placeId, direction) => {
    const currentOrder =
      planner.itineraryOrder || planner.selectedPlaces.map((place) => place.id);
    const index = currentOrder.indexOf(placeId);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= currentOrder.length) return;
    const nextOrder = [...currentOrder];
    [nextOrder[index], nextOrder[nextIndex]] = [nextOrder[nextIndex], nextOrder[index]];
    updatePlanner({ itineraryOrder: nextOrder });
  };
  const addCustomPlace = async (event) => {
    event.preventDefault();
    const name = customPlaceForm.name.trim();
    const city = customPlaceForm.city.trim() || planner.destination.trim();
    if (!name || !city) {
      setCustomPlaceStatus('Add a place name and city or destination.');
      return;
    }
    setCustomPlaceStatus('Finding its map location…');
    try {
      const result = await geocodeWithNominatim(`${name}, ${city}`);
      if (!result || !validMapLocation(result.location)) {
        setCustomPlaceStatus('No accurate map location was returned. Check the place name and city.');
        return;
      }
      const place = {
        id: `user-place-${Date.now()}`,
        name,
        city,
        category: customPlaceForm.category,
        address: result.address,
        description: customPlaceForm.description.trim(),
        durationMinutes: customPlaceForm.durationMinutes
          ? Number(customPlaceForm.durationMinutes)
          : null,
        durationEstimate: Boolean(customPlaceForm.durationMinutes),
        location: result.location,
        image: '',
        interests: [],
        source: 'user',
      };
      if (planner.selectedPlaces.some((selected) => isSamePlace(selected, place))) {
        setCustomPlaceStatus('That place is already in My Trip.');
        return;
      }
      updatePlanner({
        selectedPlaces: [...planner.selectedPlaces, place],
        itineraryOrder: null,
      });
      setFocusedPlace(place);
      setMapFocusKey((value) => value + 1);
      setCustomPlaceForm({
        name: '',
        city: '',
        category: 'Attraction',
        description: '',
        durationMinutes: '',
      });
      setCustomPlaceStatus(`${name} added to My Trip with a verified map result.`);
    } catch (error) {
      setCustomPlaceStatus(error.message || 'Could not find that place. Try again.');
    }
  };
  const addLocalEvent = (event) => {
    event.preventDefault();
    setEventError('');
    const name = eventForm.name.trim();
    const date = eventForm.date;
    const location = eventForm.location.trim();
    const description = eventForm.description.trim();
    const url = eventForm.url.trim();
    if (!name || !date || !location || !description) {
      setEventError('Add an event name, date, location and description.');
      return;
    }
    if (url && !/^https:\/\/\S+$/i.test(url)) {
      setEventError('Use a verified HTTPS event or organiser link.');
      return;
    }
    const newEvent = {
      id: `event-${Date.now()}`,
      name,
      date,
      location,
      description,
      url,
      source: 'manual',
    };
    updatePlanner({ localEvents: [...planner.localEvents, newEvent] });
    setEventForm({ name: '', date: '', location: '', description: '', url: '' });
  };
  const previewWhatIf = (event) => {
    event.preventDefault();
    let nextPlanner = { ...planner };
    let changes = [];
    let affected = [];
    if (scenario === 'Arrive late') {
      const [hours = '09', minutes = '00'] = (planner.arrivalTime || '09:00').split(':');
      const totalMinutes = Math.min(1439, Number(hours) * 60 + Number(minutes) + Number(whatIfDelay));
      nextPlanner.arrivalTime = `${String(Math.floor(totalMinutes / 60)).padStart(2, '0')}:${String(totalMinutes % 60).padStart(2, '0')}`;
      changes = [`Arrival moved ${whatIfDelay} minutes later, to ${nextPlanner.arrivalTime}.`];
    } else if (scenario === 'Skip a destination') {
      const place = planner.selectedPlaces.find((item) => item.id === (whatIfPlaceId || planner.selectedPlaces[0]?.id));
      if (!place) {
        setTripError('Choose a selected destination to simulate skipping.');
        return;
      }
      affected = [place];
      nextPlanner.selectedPlaces = planner.selectedPlaces.filter((item) => item.id !== place.id);
      nextPlanner.itineraryOrder = null;
      changes = [`${place.name} is removed from this proposed trip change.`];
    } else if (scenario === 'Add a destination') {
      const place = brochurePlaces.find(
        (item) =>
          item.id === whatIfPlaceId &&
          !planner.selectedPlaces.some((selected) => isSamePlace(selected, item)),
      );
      if (!place) {
        setTripError('Choose an available place first, or add one from destination discovery.');
        return;
      }
      nextPlanner.selectedPlaces = [...planner.selectedPlaces, place];
      nextPlanner.itineraryOrder = null;
      changes = [`${place.name} is added to the proposed trip.`];
    } else if (scenario === 'Rain plan') {
      affected = planner.selectedPlaces.filter((place) =>
        /nature|park|beach|water|outdoor|hike|mountain/i.test(`${place.category} ${place.name}`),
      );
      nextPlanner.selectedPlaces = planner.selectedPlaces.filter((place) => !affected.includes(place));
      nextPlanner.itineraryOrder = null;
      changes = affected.length
        ? [`${affected.length} outdoor stop${affected.length === 1 ? '' : 's'} removed from the proposed itinerary. Weather is not live or verified.`]
        : ['No selected place is clearly marked outdoors; the itinerary stays unchanged. Weather is not live or verified.'];
    } else if (scenario === 'Change travel date') {
      if (!planner.date || !planner.returnDate) {
        setTripError('Set both trip dates before simulating a date change.');
        return;
      }
      const shiftDate = (date) => {
        const shifted = new Date(`${date}T00:00:00Z`);
        shifted.setUTCDate(shifted.getUTCDate() + Number(whatIfDateShift));
        return shifted.toISOString().slice(0, 10);
      };
      nextPlanner.date = shiftDate(planner.date);
      nextPlanner.returnDate = shiftDate(planner.returnDate);
      changes = [`Trip dates move ${whatIfDateShift} day${whatIfDateShift === 1 ? '' : 's'} later.`];
    }
    setTripError('');
    setWhatIfPreview({
      scenario,
      planner: nextPlanner,
      itinerary: buildItinerary(nextPlanner.selectedPlaces, nextPlanner),
      changes,
      affected,
    });
  };
  const confirmWhatIf = () => {
    if (!whatIfPreview) return;
    setPlanner(whatIfPreview.planner);
    setWhatIfPreview(null);
    setTripSaved(true);
    setTripError('');
  };
  const submitLocationSearch = (event) => {
    event.preventDefault();
    const query = placeSearch.trim();
    searchSequenceRef.current += 1;
    setSearchRequest(null);
    setLocationSearchResults([]);
    setFocusedPlace(null);
    setPlaceCategory('All categories');
    if (!query) {
      setLocationSearchStatus('empty');
      setLocationSearchError('Enter a city, landmark, restaurant or attraction to search.');
      return;
    }
    setLocationSearchStatus('loading');
    setLocationSearchError('');
    setSearchRequest({ query, id: searchSequenceRef.current });
  };
  const geocodeMissingPlaces = async () => {
    const candidates = [
      ...new Map(
        [...availableAttractions, ...planner.selectedPlaces].map((place) => [place.id, place]),
      ).values(),
    ].filter((place) => !place.location);
    if (!candidates.length) {
      setGeocodeMessage('Every discovered place already has map coordinates.');
      setGeocodeStatus('ready');
      return;
    }
    setGeocodeStatus('loading');
    setGeocodeMessage('Nominatim requests are spaced out to respect its public service policy.');
    const found = {};
    let misses = 0;
    for (const place of candidates) {
      try {
        const result = await geocodeWithNominatim(`${place.name}, ${place.city}`);
        if (result) found[place.id] = result;
        else misses += 1;
      } catch {
        misses += 1;
      }
    }
    setPlaceLocations((current) => ({ ...current, ...found }));
    setPlanner((current) => ({
      ...current,
      selectedPlaces: current.selectedPlaces.map((place) =>
        found[place.id] ? { ...place, ...found[place.id] } : place,
      ),
    }));
    setGeocodeStatus(misses ? 'error' : 'ready');
    setGeocodeMessage(
      misses
        ? `Located ${Object.keys(found).length} places; Nominatim could not geocode ${misses}.`
        : `Located ${Object.keys(found).length} places with Nominatim.`,
    );
  };
  const total =
    picked.price * booking.guests + (booking.transfer ? (isIndia ? 1200 : 85) * booking.guests : 0);
  const route = (id) => {
    location.hash = id;
  };
  const openBook = (tour) => {
    setPicked(tour);
    setConfirm(false);
    setModal('book');
  };
  const navigateSlide = (next, direction) => {
    if (next === slide) return;
    const forward =
      direction ??
      (next === 0 && slide === activeTours.length - 1
        ? 1
        : next === activeTours.length - 1 && slide === 0
          ? -1
          : next > slide
            ? 1
            : -1);
    setPreviousSlide(slide);
    setSlideDirection(forward);
    setSlide(next);
  };
  const switchSlide = (dir) =>
    navigateSlide((slide + dir + activeTours.length) % activeTours.length, dir);
  const navigateTripSlide = (next, direction) => {
    if (next === tripSlide) return;
    const forward =
      direction ??
      (next === 0 && tripSlide === tripPhotos.length - 1
        ? 1
        : next === tripPhotos.length - 1 && tripSlide === 0
          ? -1
          : next > tripSlide
            ? 1
            : -1);
    setPreviousTripSlide(tripSlide);
    setTripSlideDirection(forward);
    setTripSlide(next);
  };
  const switchTripSlide = (dir) =>
    navigateTripSlide((tripSlide + dir + tripPhotos.length) % tripPhotos.length, dir);
  const openGallery = (items, index = 0) => setLightbox({ items, index });
  const copyTripLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/#trips`);
      setCopyNotice('Trip link copied.');
    } catch {
      setCopyNotice('Clipboard is unavailable. Select the link above to copy it.');
    }
  };
  const tourGallery = activeTours.map(({ image, name, place }) => ({ image, name, place }));
  const lightboxItem = lightbox?.items[lightbox.index];
  const detailImages = [
    picked.image,
    ...(isIndia ? ['jaipur', 'kerala', 'varanasi'] : ['coast', 'greece', 'island']),
  ];
  const detailGalleryItems = detailImages.map((image, index) => ({
    image,
    name: `${picked.place} view ${index + 1}`,
    place: picked.place,
  }));
  const detailStops = isIndia ? picked.route.split(' · ') : ['Positano', 'Amalfi', 'Ravello'];
  const activeDetailStop = detailStops.includes(selectedStop) ? selectedStop : detailStops[0];
  const handleStaySearch = (event) => {
    event.preventDefault();
    setStayNotice(
      `Sample stays for ${stayDates.checkIn} to ${stayDates.checkOut} · ${guestCount} guests. Live availability is not connected.`,
    );
  };
  const hero = activeTours[slide];

  return (
    <>
      <header className="topbar">
        <a href="#home" className="brand" onClick={() => setMobileOpen(false)}>
          <span className="compass">✣</span> TRAVORA
        </a>
        <nav className={mobileOpen ? 'nav open' : 'nav'} aria-label="Main navigation">
          {navItems.map(([label, id]) => (
            <a
              className={page === id ? 'current' : ''}
              href={`#${id}`}
              key={id}
              onClick={() => setMobileOpen(false)}
            >
              {label}
            </a>
          ))}
          <button
            className="login-link"
            onClick={() => {
              setMobileOpen(false);
              setRegion('');
            }}
          >
            📍 {isIndia ? 'India · INR' : 'International · USD'}
          </button>
          <button
            className="login-link"
            onClick={() => {
              setLoginNotice('');
              setModal('login');
            }}
          >
            Login
          </button>
          <a className="nav-cta" href="#planner" onClick={() => setMobileOpen(false)}>
            Get Started <span>↗</span>
          </a>
        </nav>
        <button
          className="hamb"
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? '×' : '☰'}
        </button>
      </header>
      <main>
        {page === 'home' && (
          <>
            <section className="hero-slide">
              {previousSlide !== null && (
                <Photo
                  key={`hero-image-previous-${previousSlide}`}
                  name={activeTours[previousSlide].image}
                  alt=""
                  priority
                  className={`hero-bg hero-bg-previous ${slideDirection > 0 ? 'hero-slide-exit-left' : 'hero-slide-exit-right'}`}
                />
              )}
              <Photo
                key={`hero-image-${slide}`}
                name={hero.image}
                alt={hero.place}
                priority
                className={`hero-bg hero-bg-current ${slideDirection > 0 ? 'hero-slide-enter-right' : 'hero-slide-enter-left'}`}
              />
              <div className="hero-shade" />
              <div className="hero-content">
                <span className="eyebrow light">THE GOOD KIND OF GETTING LOST</span>
                <h1>
                  {hero.place.split(',')[0]}
                  <br />
                  <i>is calling.</i>
                </h1>
                <p>{hero.blurb}</p>
                <div className="hero-actions">
                  <button className="button white" onClick={() => openBook(hero)}>
                    Explore this trip <span>↗</span>
                  </button>
                  <button className="gallery-link" onClick={() => openGallery(tourGallery, slide)}>
                    ▣ &nbsp; View gallery
                  </button>
                </div>
              </div>
              <div className="slide-controls">
                <button aria-label="Previous slide" onClick={() => switchSlide(-1)}>
                  ←
                </button>
                {activeTours.map((t, i) => (
                  <button
                    key={t.id}
                    aria-label={`Go to slide ${i + 1}`}
                    aria-pressed={slide === i}
                    className={slide === i ? 'dot selected' : 'dot'}
                    onClick={() => navigateSlide(i)}
                  />
                ))}
                <button aria-label="Next slide" onClick={() => switchSlide(1)}>
                  →
                </button>
              </div>
              <div className="hero-count" key={`hero-count-${slide}`}>
                <b>0{slide + 1}</b> / 0{activeTours.length}
              </div>
            </section>
            <section className="search-card wrap">
              <label>
                <small>DESTINATION / KEYWORD</small>
                <input
                  aria-label="Destination or keyword"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Where would you like to go?"
                />
              </label>
              <label>
                <small>DEPARTURE DATE</small>
                <input
                  aria-label="Departure date"
                  type="date"
                  min={today}
                  value={booking.date}
                  onChange={(e) => setBooking({ ...booking, date: e.target.value })}
                />
              </label>
              <label>
                <small>MAXIMUM BUDGET</small>
                <select
                  aria-label="Maximum tour budget"
                  value={budget}
                  onChange={(e) => setBudget(+e.target.value)}
                >
                  {!budgetIsPreset && (
                    <option value={budget}>Current budget · {money(budget)}</option>
                  )}
                  <option value={isIndia ? 50000 : 2500}>Any budget</option>
                  {budgetOptions.map((amount) => (
                    <option key={amount} value={amount}>
                      Under {money(amount)}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="button blue"
                onClick={() =>
                  document.getElementById('tours')?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                Search tours <span>⌕</span>
              </button>
            </section>
            <section className="section wrap" id="tours">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">MADE FOR YOUR KIND OF GETAWAY</span>
                  <h2>
                    Explore by <i>travel mood</i>
                  </h2>
                </div>
                <a className="under-link" href="#destinations">
                  See all destinations ↗
                </a>
              </div>
              <div className="chips">
                {moods.map((m) => (
                  <button
                    type="button"
                    key={m}
                    aria-pressed={mood === m}
                    onClick={() => setMood(m)}
                    className={mood === m ? 'chip active' : 'chip'}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="section-heading tour-heading">
                <h2>
                  Signature <i>tour packages</i>
                </h2>
                <div className="controls">
                  <div className="segmented">
                    <button aria-pressed={layout === 'grid'} onClick={() => setLayout('grid')}>
                      ▦ Grid
                    </button>
                    <button aria-pressed={layout === 'list'} onClick={() => setLayout('list')}>
                      ☷ List
                    </button>
                  </div>
                  <select
                    aria-label="Sort tours"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                  >
                    <option>Featured</option>
                    <option>Price Low-to-High</option>
                    <option>Top Rated</option>
                    <option>Shortest Duration</option>
                  </select>
                </div>
              </div>
              <p className="trip-data-note">Editorial sample itineraries, prices, ratings and photographs only; these are not verified offers or live availability.</p>
              <div className="chips tour-tabs">
                {categories.map((c) => (
                  <button
                    type="button"
                    className={tab === c ? 'chip active' : 'chip'}
                    key={c}
                    aria-pressed={tab === c}
                    onClick={() => setTab(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="filter-row">
                <label className="search-small">
                  ⌕{' '}
                  <input
                    aria-label="Search tours"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search tours"
                  />
                </label>
                <label className="budget-range">
                  Budget up to <b className="nums">{money(budget)}</b>
                  <input
                    aria-label="Maximum tour budget"
                    type="range"
                    min={isIndia ? 5000 : 800}
                    max={isIndia ? 50000 : 2500}
                    step={isIndia ? 500 : 50}
                    value={budget}
                    onChange={(e) => setBudget(+e.target.value)}
                  />
                </label>
              </div>
              <p className="result-feedback" role="status" aria-live="polite">
                {filtered.length} {filtered.length === 1 ? 'tour' : 'tours'} match the selected
                filters.
              </p>
              {filtered.length ? (
                <div className={`tour-grid ${layout === 'list' ? 'list-view' : ''}`}>
                  {filtered.map((t) => (
                    <article className="tour-card" key={t.id}>
                      <button
                        className="tour-photo"
                        aria-label={`Open ${t.name} gallery`}
                        onClick={() => openGallery(tourGallery, activeTours.indexOf(t))}
                      >
                        <Photo name={t.image} alt={t.place} />
                        <span className="photo-badge">{t.type}</span>
                      </button>
                      <button
                        className={wish.includes(t.id) ? 'heart saved' : 'heart'}
                        aria-label={wish.includes(t.id) ? 'Remove from saved' : 'Save tour'}
                        aria-pressed={wish.includes(t.id)}
                        onClick={() =>
                          setWish(
                            wish.includes(t.id) ? wish.filter((x) => x !== t.id) : [...wish, t.id],
                          )
                        }
                      >
                        {wish.includes(t.id) ? '♥' : '♡'}
                      </button>
                      <div className="tour-copy">
                        <div className="tour-meta">
                          <span>✦ {t.rating}</span>
                          <span>{t.days} days</span>
                        </div>
                        <h3>{t.name}</h3>
                        <p className="muted">⌖ {t.place}</p>
                        <p className="route-line">{t.route}</p>
                        <div className="tour-bottom">
                          <span>
                            from <strong className="price nums">{money(t.price)}</strong>
                            <small> / person</small>
                          </span>
                          <button className="button blue small" onClick={() => openBook(t)}>
                            Quick book ↗
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="empty">
                  <h3>No trips quite like that yet.</h3>
                  <p>Try a different mood, category or budget.</p>
                  <button
                    className="button blue"
                    onClick={() => {
                      setMood('All Moods');
                      setTab('All Tours');
                      setSort('Featured');
                      setBudget(isIndia ? 50000 : 2500);
                      setQuery('');
                    }}
                  >
                    Reset filters
                  </button>
                </div>
              )}
            </section>
            <section className="feature-strip wrap">
              <div className="strip-title">
                <span className="eyebrow">A GOOD PLACE TO LAND</span>
                <h2>
                  Stay a little <i>longer.</i>
                </h2>
              </div>
              {activeStays.slice(0, 3).map((s) => (
                <button key={s.name} className="mini-stay" onClick={() => route('stays')}>
                  <Photo name={s.image} alt={s.name} />
                  <span>
                    <b>{s.name}</b>
                    <small>
                      {s.place} · {money(s.price)}/night
                    </small>
                  </span>
                  <b>↗</b>
                </button>
              ))}
            </section>
            <section className="planning-banner wrap">
              <div>
                <span className="eyebrow light">YOUR TRIP, THOUGHTFULLY CONNECTED</span>
                <h2>
                  A little more wonder.
                  <br />
                  <i>A lot less what-next?</i>
                </h2>
                <p>Map the days, save the good finds, and keep your whole crew in the loop.</p>
                <a href="#planner" className="button white">
                  Meet your planner ↗
                </a>
              </div>
              <div className="banner-orbit">
                ✦<span>TIME</span>
                <span>PLACES</span>
                <span>PEOPLE</span>
              </div>
            </section>
          </>
        )}
        {page === 'destinations' && (
          <section className="section wrap page-section">
            <span className="eyebrow">{isIndia ? 'EXPLORE INDIA' : 'A WORLD OF SOMEWHERE'}</span>
            <h1 className="page-title">
              {isIndia ? (
                <>
                  Find your <i>India.</i>
                </>
              ) : (
                <>
                  Find your <i>somewhere.</i>
                </>
              )}
            </h1>
            <p className="page-lead">
              Photo-first inspiration, with room for the places you have not heard of yet.
            </p>
            <div className="destination-search">
              <input
                aria-label="Search destinations"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search a destination, country or feeling"
              />
              <button
                type="button"
                className="button blue"
                onClick={() =>
                  document
                    .querySelector('.destination-mosaic')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
              >
                ⌕ Explore
              </button>
            </div>
            <div className="chips">
              {destFilters.map((x) => (
                <button
                  key={x}
                  className={destType === x ? 'chip active' : 'chip'}
                  aria-pressed={destType === x}
                  onClick={() => setDestType(x)}
                >
                  {x}
                </button>
              ))}
            </div>
            <p className="result-feedback" role="status" aria-live="polite">
              {filteredDestinations.length}{' '}
              {filteredDestinations.length === 1 ? 'destination' : 'destinations'} found.
            </p>
            {filteredDestinations.length ? (
              <div className="destination-mosaic">
                {filteredDestinations.map((t, i) => (
                  <button
                    type="button"
                    key={t.id}
                    className={`destination-tile tile-${i % 4}`}
                    onClick={() => {
                      setPicked(t);
                      setSelectedStop('');
                      route('destination-detail');
                    }}
                  >
                    <Photo name={t.image} alt={t.place} />
                    <span>
                      <small>{t.place}</small>
                      <b>{t.name}</b>
                      <em>{t.mood} ↗</em>
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty">
                <h3>No destinations match that search.</h3>
                <p>Try another place or filter.</p>
                <button
                  type="button"
                  className="button blue"
                  onClick={() => {
                    setDestType('All Places');
                    setQuery('');
                  }}
                >
                  Reset destination search
                </button>
              </div>
            )}
            <aside className="travel-tip-card" aria-label="A Little Travel Tip">
              <span className="travel-tip-icon" aria-hidden="true">
                {currentTravelTip.icon}
              </span>
              <div className="travel-tip-content">
                <span className="eyebrow">
                  A LITTLE TRAVEL TIP · {currentTravelTip.category}
                  {travelTipDestination ? '' : ' · GENERAL'}
                </span>
                <p
                  key={`${travelTipDestination || 'general'}-${travelTipIndex}`}
                  className="travel-tip-copy"
                  aria-live="polite"
                >
                  {travelTipText}
                </p>
              </div>
              <button
                type="button"
                className="button white small travel-tip-button"
                onClick={() => setTravelTipIndex((index) => (index + 1) % travelTips.length)}
              >
                Show another tip <span aria-hidden="true">↻</span>
              </button>
            </aside>
            <section className="destination-discovery" aria-labelledby="discovery-title">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">A FEW GOOD STOPS</span>
                  <h2 id="discovery-title">
                    Discover <i>{planner.destination || 'your destination'}.</i>
                  </h2>
                  <p className="page-lead">
                    {planner.interests.length
                      ? `Picked for your interests: ${planner.interests.join(' · ')}`
                      : 'Browse a few sample places and add your favourites to your trip.'}
                  </p>
                </div>
                <span className="discovery-count" role="status" aria-live="polite">
                  {planner.selectedPlaces.length} selected for your trip
                </span>
              </div>
              <form className="discovery-controls" onSubmit={submitLocationSearch}>
                <label className="search-small">
                  ⌕{' '}
                  <input
                    aria-label="Search OpenStreetMap locations"
                    value={placeSearch}
                    onChange={(e) => {
                      searchSequenceRef.current += 1;
                      setSearchRequest(null);
                      setPlaceSearch(e.target.value);
                      setLocationSearchResults(null);
                      setLocationSearchStatus('idle');
                      setLocationSearchError('');
                      setFocusedPlace(null);
                    }}
                    placeholder="City, landmark, restaurant or attraction"
                  />
                </label>
                <button
                  type="submit"
                  className="button blue small"
                  disabled={locationSearchStatus === 'loading'}
                >
                  {locationSearchStatus === 'loading' ? 'Searching…' : 'Search locations'}
                </button>
                <label className="discovery-category">
                  <span>Category</span>
                  <select
                    aria-label="Filter attractions by category"
                    value={placeCategory}
                    onChange={(e) => setPlaceCategory(e.target.value)}
                  >
                    <option>All categories</option>
                    {attractionCategories.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </label>
                <label className="discovery-category">
                  <span>Interest</span>
                  <select
                    aria-label="Filter places by trip interest"
                    value={placeInterest}
                    onChange={(e) => setPlaceInterest(e.target.value)}
                  >
                    <option>All interests</option>
                    {(planner.interests.length ? planner.interests : tripInterests).map((interest) => (
                      <option key={interest}>{interest}</option>
                    ))}
                  </select>
                </label>
              </form>
              {locationSearchStatus === 'loading' && (
                <p className="discovery-feedback" role="status">Searching OpenStreetMap locations…</p>
              )}
              {locationSearchStatus === 'idle' && placeSearch.trim() && (
                <p className="discovery-feedback" role="status">Press Search locations to look up this place on OpenStreetMap.</p>
              )}
              {locationSearchStatus === 'error' && (
                <p className="discovery-feedback discovery-feedback-error" role="alert">{locationSearchError}</p>
              )}
              {locationSearchStatus === 'empty' && (
                <p className="discovery-feedback" role="status">
                  {locationSearchError || `No matching location found for “${placeSearch}”. Try a more specific name or nearby city.`}
                </p>
              )}
              <form className="custom-place-form" onSubmit={addCustomPlace}>
                <div>
                  <span className="eyebrow">YOUR OWN FIND</span>
                  <h3>Add a place to <i>My Trip.</i></h3>
                  <p>We use one Nominatim lookup for its map point. No rating, hours or photo is invented.</p>
                </div>
                <label>
                  Place name
                  <input
                    required
                    value={customPlaceForm.name}
                    onChange={(event) => setCustomPlaceForm({ ...customPlaceForm, name: event.target.value })}
                    placeholder="e.g. a museum or cafe"
                  />
                </label>
                <label>
                  City or area
                  <input
                    value={customPlaceForm.city}
                    onChange={(event) => setCustomPlaceForm({ ...customPlaceForm, city: event.target.value })}
                    placeholder={planner.destination || 'City or area'}
                  />
                </label>
                <label>
                  Category
                  <select
                    value={customPlaceForm.category}
                    onChange={(event) => setCustomPlaceForm({ ...customPlaceForm, category: event.target.value })}
                  >
                    {['Attraction', 'Food & services', 'Shopping', 'History', 'Nature', 'Leisure', 'Experience'].map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Visit length estimate (minutes, optional)
                  <input
                    type="number"
                    min="15"
                    max="420"
                    step="15"
                    value={customPlaceForm.durationMinutes}
                    onChange={(event) => setCustomPlaceForm({ ...customPlaceForm, durationMinutes: event.target.value })}
                  />
                </label>
                <label className="custom-place-description">
                  Your note (optional)
                  <input
                    value={customPlaceForm.description}
                    onChange={(event) => setCustomPlaceForm({ ...customPlaceForm, description: event.target.value })}
                  />
                </label>
                <button type="submit" className="button teal" disabled={destinationLookupStatus === 'loading'}>
                  Add place ↗
                </button>
                {customPlaceStatus && <p className="trip-data-note" role="status">{customPlaceStatus}</p>}
              </form>
              <DiscoveryMap
                places={filteredAttractions}
                selectedPlaces={planner.selectedPlaces}
                destinationLocation={destinationLocation}
                focusedLocation={focusedPlace?.location}
                focusVersion={mapFocusKey}
                onFocusPlace={(location) => {
                  setFocusedPlace({ location });
                  setMapFocusKey((value) => value + 1);
                }}
                onTogglePlace={toggleDiscoveryPlace}
                onLocateDestination={locateDestination}
                destinationStatus={destinationLookupStatus}
                destinationError={destinationLookupError}
                onGeocodePlaces={geocodeMissingPlaces}
                geocodeStatus={geocodeStatus}
                geocodeMessage={geocodeMessage}
              />
              {locationSearchStatus === 'ready' ||
              (locationSearchStatus === 'idle' && !placeSearch.trim()) ? (
                filteredAttractions.length ? (
                <div className="discovery-grid">
                  {filteredAttractions.map((place) => {
                    const selected = planner.selectedPlaces.some((item) => isSamePlace(item, place));
                    return (
                      <article
                        key={place.id}
                        className={`discovery-card${selected ? ' selected' : ''}`}
                      >
                        {place.image ? (
                          <Photo name={place.image} alt={place.name} />
                        ) : (
                          <div className="discovery-place-card-art" aria-hidden="true">
                            <span>⌖</span>
                            <b>{place.category}</b>
                          </div>
                        )}
                        <div className="discovery-card-copy">
                          <div className="discovery-card-meta">
                            <span>{place.category}</span>
                            {place.duration && <span>◷ {place.duration}</span>}
                          </div>
                          <h3>{place.name}</h3>
                          <p className="discovery-address">{place.address || place.city}</p>
                          {place.rating !== null && place.rating !== undefined && (
                            <p className="discovery-rating">
                              ★ {place.rating.toFixed(1)}
                              {place.userRatingCount
                                ? ` · ${place.userRatingCount.toLocaleString()} ratings`
                                : ''}
                            </p>
                          )}
                          {place.description && <p>{place.description}</p>}
                          {place.source === 'sample' && (
                            <small className="sample-data-note">Illustrative sample listing · verify details independently</small>
                          )}
                          <label className="discovery-include">
                            <input
                              type="checkbox"
                              checked={selected}
                              onChange={() => toggleDiscoveryPlace(place)}
                            />
                            <span>Include in My Trip</span>
                          </label>
                          <button
                            type="button"
                            className="discovery-card-focus"
                            onClick={() => selectDiscoveryPlace(place)}
                          >
                            Show selected place on map ↗
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="empty discovery-empty">
                  <h3>{locationSearchStatus === 'ready' ? 'No locations match this category.' : 'No sample places match those filters.'}</h3>
                  <p>{locationSearchStatus === 'ready' ? 'Try another category or search.' : 'Search OpenStreetMap for a city, landmark or local place.'}</p>
                  <button
                    type="button"
                    className="button blue"
                    onClick={() => {
                      setPlaceSearch('');
                      setPlaceCategory('All categories');
                      setLocationSearchResults(null);
                      setLocationSearchStatus('idle');
                      setLocationSearchError('');
                    }}
                  >
                    Clear search and filters
                  </button>
                </div>
                )
              ) : null}
            </section>
          </section>
        )}
        {page === 'destination-detail' && (
          <section className="section wrap page-section">
            <button type="button" className="back-link" onClick={() => route('destinations')}>
              ← All destinations
            </button>
            <div className="section-heading detail-head">
              <div>
                <span className="eyebrow">{picked.place}</span>
                <h1 className="page-title">
                  {isIndia ? (
                    <>
                      The journey, <i>closer.</i>
                    </>
                  ) : (
                    <>
                      The coast, <i>closer.</i>
                    </>
                  )}
                </h1>
                <p className="page-lead">
                  {isIndia
                    ? picked.blurb
                    : 'A route made for sea air, small harbours and one more swim.'}
                </p>
              </div>
              <button type="button" className="button blue" onClick={() => openBook(picked)}>
                Plan this route ↗
              </button>
            </div>
            <div className="detail-gallery">
              {detailImages.map((key, i) => (
                <button
                  type="button"
                  key={key}
                  aria-label={`View ${picked.place} photo ${i + 1}`}
                  onClick={() => openGallery(detailGalleryItems, i)}
                >
                  <Photo name={key} alt={`${picked.place} view ${i + 1}`} />
                </button>
              ))}
            </div>
            <div className="detail-columns">
              <div>
                <span className="eyebrow">GOOD TO KNOW</span>
                <h2>
                  {isIndia ? (
                    <>
                      Little moments, <i>local stories.</i>
                    </>
                  ) : (
                    <>
                      Little moments, <i>big coastline.</i>
                    </>
                  )}
                </h2>
                <p className="page-lead">
                  {isIndia
                    ? 'Explore local food, heritage stops and scenic routes at an easy pace.'
                    : 'Keep the days open: a ferry, a long lunch, and time to follow whichever lane looks lovely.'}
                </p>
                <div className="highlight-grid">
                  <span>
                    ✦ {isIndia ? 'Local highlights' : 'Swim spots'}
                    <small>{isIndia ? 'Historic sights' : 'Clear-water coves'}</small>
                  </span>
                  <span>
                    ⌖ Local favourites
                    <small>{isIndia ? 'Regional food' : 'Harbour-side kitchens'}</small>
                  </span>
                  <span>
                    ◷ Easy pace<small>Room for detours</small>
                  </span>
                </div>
              </div>
              <div className="route-map">
                <div className="route-art">
                  <svg
                    viewBox="0 0 500 220"
                    role="img"
                    aria-label="Illustrated local route connecting three stops"
                  >
                    <path
                      d="M40 160 C135 10 210 210 290 90 S410 40 460 130"
                      fill="none"
                      stroke="#3867D6"
                      strokeWidth="4"
                      strokeDasharray="9 8"
                    />
                    <circle cx="40" cy="160" r="10" />
                    <circle cx="290" cy="90" r="10" />
                    <circle cx="460" cy="130" r="10" />
                  </svg>
                </div>
                <div className="stop-tabs">
                  {detailStops.map((stop, i) => (
                    <button
                      type="button"
                      key={stop}
                      aria-pressed={activeDetailStop === stop}
                      onClick={() => setSelectedStop(stop)}
                      className={activeDetailStop === stop ? 'active' : ''}
                    >
                      <b>{stop}</b>
                      <small>
                        {i === 0
                          ? 'Start here'
                          : isIndia
                            ? 'Local transfer'
                            : i === 1
                              ? '35 min ferry'
                              : '20 min bus'}
                      </small>
                    </button>
                  ))}
                </div>
                <p className="tip">
                  {isIndia
                    ? 'Tip: confirm road and local transfer times close to your travel date.'
                    : 'Tip: check local ferry times close to your travel date; seasonal schedules can change.'}
                </p>
              </div>
            </div>
          </section>
        )}
        {page === 'stays' && (
          <section className="section wrap page-section">
            <span className="eyebrow">SLEEP SOMEWHERE SPECIAL</span>
            <h1 className="page-title">
              Stay for the <i>feeling.</i>
            </h1>
            <p className="trip-data-note">Illustrative stay listings, nightly prices, ratings and photographs only. Availability and booking are not connected.</p>
            <form className="stay-search" onSubmit={handleStaySearch}>
              <label>
                <small>WHERE</small>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Destination or property"
                  aria-label="Destination or property"
                />
              </label>
              <label>
                <small>CHECK IN</small>
                <input
                  type="date"
                  required
                  min={today}
                  value={stayDates.checkIn}
                  onChange={(e) =>
                    setStayDates({
                      ...stayDates,
                      checkIn: e.target.value,
                      checkOut:
                        stayDates.checkOut && stayDates.checkOut < e.target.value
                          ? ''
                          : stayDates.checkOut,
                    })
                  }
                />
              </label>
              <label>
                <small>CHECK OUT</small>
                <input
                  type="date"
                  required
                  min={stayDates.checkIn || today}
                  value={stayDates.checkOut}
                  onChange={(e) => setStayDates({ ...stayDates, checkOut: e.target.value })}
                />
              </label>
              <div className="guest-select">
                <small>GUESTS</small>
                <button
                  type="button"
                  aria-label="Decrease guests"
                  disabled={guestCount <= 1}
                  onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                >
                  −
                </button>
                <b className="nums" aria-live="polite">
                  {guestCount}
                </b>
                <button
                  type="button"
                  aria-label="Increase guests"
                  disabled={guestCount >= 12}
                  onClick={() => setGuestCount(Math.min(12, guestCount + 1))}
                >
                  +
                </button>
              </div>
              <button type="submit" className="button blue">
                Search stays
              </button>
            </form>
            {stayNotice && (
              <p className="search-feedback" role="status">
                {stayNotice}
              </p>
            )}
            <div className="stay-layout">
              <aside className="filters">
                <h3>Find your fit</h3>
                <p>Property type</p>
                {['All stays', 'Hotels', 'Resorts', 'Villas', 'Hostels', 'Homestays'].map((x) => (
                  <button
                    type="button"
                    key={x}
                    aria-pressed={stayType === x}
                    className={stayType === x ? 'filter-active' : ''}
                    onClick={() => setStayType(x)}
                  >
                    {x}
                  </button>
                ))}
                <hr />
                <label>
                  Maximum nightly price <b className="nums">{money(stayBudget)}</b>
                  <input
                    aria-label="Maximum nightly price"
                    type="range"
                    min={isIndia ? 1000 : 50}
                    max={isIndia ? 50000 : 500}
                    step={isIndia ? 500 : 10}
                    value={stayBudget}
                    onChange={(e) => setStayBudget(+e.target.value)}
                  />
                </label>
                <p>Guest rating</p>
                <select
                  aria-label="Minimum guest rating"
                  value={stayRating}
                  onChange={(e) => setStayRating(Number(e.target.value))}
                >
                  <option value="0">Any rating</option>
                  <option value="4.5">4.5 and above</option>
                  <option value="4.8">4.8 and above</option>
                </select>
                <p>Amenities</p>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={stayAmenities.includes('Pool')}
                    onChange={() =>
                      setStayAmenities((a) =>
                        a.includes('Pool') ? a.filter((x) => x !== 'Pool') : [...a, 'Pool'],
                      )
                    }
                  />{' '}
                  Pool
                </label>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={stayAmenities.includes('Sea view')}
                    onChange={() =>
                      setStayAmenities((a) =>
                        a.includes('Sea view')
                          ? a.filter((x) => x !== 'Sea view')
                          : [...a, 'Sea view'],
                      )
                    }
                  />{' '}
                  Sea view / beach
                </label>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={stayAmenities.includes('Breakfast')}
                    onChange={() =>
                      setStayAmenities((a) =>
                        a.includes('Breakfast')
                          ? a.filter((x) => x !== 'Breakfast')
                          : [...a, 'Breakfast'],
                      )
                    }
                  />{' '}
                  Breakfast
                </label>
              </aside>
              <div className="stay-results">
                <div className="results-top">
                  <span>{filteredStays.length} places to stay</span>
                  <div className="segmented">
                    <button
                      type="button"
                      className={!mapMode ? 'sel' : ''}
                      aria-pressed={!mapMode}
                      onClick={() => setMapMode(false)}
                    >
                      ☷ List
                    </button>
                    <button
                      type="button"
                      className={mapMode ? 'sel' : ''}
                      aria-pressed={mapMode}
                      onClick={() => setMapMode(true)}
                    >
                      ⌖ Map
                    </button>
                  </div>
                </div>
                {mapMode ? (
                  <div>
                    <p className="map-note">Illustrative map preview · sample stay prices</p>
                    <div className="fake-map">
                      <span className="map-water">{isIndia ? 'India' : 'Aegean Sea'}</span>
                      {filteredStays.map((stay, i) => (
                        <button
                          type="button"
                          key={stay.name}
                          style={{
                            left: `${15 + ((i * 17) % 75)}%`,
                            top: `${18 + ((i * 19) % 65)}%`,
                          }}
                          onClick={() => setQuery(stay.place)}
                          aria-label={`${stay.name}, ${money(stay.price)} per night`}
                        >
                          {money(stay.price)}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : filteredStays.length ? (
                  <div className="stay-list">
                    {filteredStays.map((stay) => (
                      <article className="stay-card" key={stay.name}>
                        <Photo name={stay.image} alt={stay.name} />
                        <div>
                          <span className="eyebrow">
                            {stay.type} · ★ {stay.rating}
                          </span>
                          <h3>{stay.name}</h3>
                          <p>{stay.place}</p>
                          <small>{stay.amenity}</small>
                        </div>
                        <b className="price nums">
                          {money(stay.price)}
                          <small> / night</small>
                        </b>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="empty">
                    <h3>No stays match those filters.</h3>
                    <p>Try another property type, amenity or price range.</p>
                    <button
                      type="button"
                      className="button blue"
                      onClick={() => {
                        setStayType('All stays');
                        setStayRating(0);
                        setStayAmenities([]);
                        setStayBudget(isIndia ? 10000 : 500);
                        setQuery('');
                      }}
                    >
                      Reset stay filters
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
        {page === 'experiences' && (
          <section className="section wrap page-section">
            <span className="eyebrow">MORE THAN A CHECKLIST</span>
            <h1 className="page-title">
              Go where the <i>story is.</i>
            </h1>
            <p className="page-lead">
              Local flavours, little discoveries, and the kind of afternoon you did not plan. Sample
              experience listings; live event data is not connected.
            </p>
            <div className="chips">
              {['All experiences', ...activeExperiences.map((e) => e[0])].map((x) => (
                <button
                  type="button"
                  key={x}
                  className={experienceType === x ? 'chip active' : 'chip'}
                  aria-pressed={experienceType === x}
                  onClick={() => setExperienceType(x)}
                >
                  {x}
                </button>
              ))}
            </div>
            <div className="experience-grid">
              {activeExperiences
                .filter((e) => experienceType === 'All experiences' || e[0] === experienceType)
                .map((e, i) => (
                  <article className="experience-card" key={e[0]}>
                    <button
                      type="button"
                      aria-label={`Preview ${e[1]}`}
                      onClick={() =>
                        openGallery(
                          activeExperiences
                            .filter(
                              (item) =>
                                experienceType === 'All experiences' || item[0] === experienceType,
                            )
                            .map(([place, name, image]) => ({ image, name, place })),
                          i,
                        )
                      }
                    >
                      <Photo name={e[2]} alt={e[1]} />
                      <span className="experience-tag">{e[0]}</span>
                    </button>
                    <div>
                      <h3>{e[1]}</h3>
                      <button
                        type="button"
                        className="experience-add"
                        onClick={() => {
                          const interest =
                            e[0] === 'Local Food'
                              ? 'Food'
                              : e[0] === 'Markets & Shopping'
                                ? 'Shopping'
                                : e[0] === 'Cultural' || e[0] === 'Events & Festivals'
                                  ? 'Culture'
                                  : e[0] === 'Hidden Gems'
                                    ? 'Nature'
                                    : e[0];
                          updatePlanner({
                            interests: planner.interests.includes(interest)
                              ? planner.interests
                              : [...planner.interests, interest],
                          });
                          setTripSaved(false);
                          route('planner');
                        }}
                      >
                        Add to my plan ↗
                      </button>
                    </div>
                  </article>
                ))}
            </div>
            <section className="events-planner" aria-labelledby="events-title">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">YOUR TRAVEL DATES</span>
                  <h2 id="events-title">Events & <i>local experiences.</i></h2>
                  <p className="page-lead">
                    No verified free event feed is connected. Add events from organisers you have checked.
                  </p>
                </div>
              </div>
              <form className="event-form" onSubmit={addLocalEvent}>
                <label>
                  Event name
                  <input value={eventForm.name} onChange={(event) => setEventForm({ ...eventForm, name: event.target.value })} required />
                </label>
                <label>
                  Date
                  <input type="date" value={eventForm.date} onChange={(event) => setEventForm({ ...eventForm, date: event.target.value })} required />
                </label>
                <label>
                  Location
                  <input value={eventForm.location} onChange={(event) => setEventForm({ ...eventForm, location: event.target.value })} required />
                </label>
                <label>
                  Description
                  <input value={eventForm.description} onChange={(event) => setEventForm({ ...eventForm, description: event.target.value })} required />
                </label>
                <label>
                  Verified organiser link (optional)
                  <input type="url" placeholder="https://" value={eventForm.url} onChange={(event) => setEventForm({ ...eventForm, url: event.target.value })} />
                </label>
                <button type="submit" className="button blue">Save event</button>
                {eventError && <p className="planner-error" role="alert">{eventError}</p>}
              </form>
              {planner.localEvents.length ? (
                <div className="local-event-list">
                  {planner.localEvents
                    .slice()
                    .sort((first, second) => first.date.localeCompare(second.date))
                    .map((item) => (
                      <article key={item.id}>
                        <span className="eyebrow">
                          USER ADDED · {!planner.date || !planner.returnDate ? 'TRIP DATES NOT SET' : tripEvents.includes(item) ? 'ON TRIP DATES' : 'OUTSIDE TRIP DATES'} · VERIFY DETAILS
                        </span>
                        <h3>{item.name}</h3>
                        <p>{item.date} · {item.location}</p>
                        <p>{item.description}</p>
                        {item.url && <a href={item.url} target="_blank" rel="noreferrer">Organiser information ↗</a>}
                        <button
                          type="button"
                          className="button white small"
                          onClick={() => updatePlanner({ localEvents: planner.localEvents.filter((savedEvent) => savedEvent.id !== item.id) })}
                        >
                          Remove event
                        </button>
                      </article>
                    ))}
                </div>
              ) : (
                <p className="trip-data-note">No events saved for this trip yet. Enter an event only after verifying it with its organiser.</p>
              )}
              {eventsOutsideTrip > 0 && (
                <p className="trip-data-note" role="status">
                  {eventsOutsideTrip} saved event{eventsOutsideTrip === 1 ? ' is' : 's are'} outside the current trip dates or dates are not set; {tripEvents.length} fall within them.
                </p>
              )}
            </section>
          </section>
        )}
        {page === 'brochure' && (
          <Suspense fallback={<p className="section wrap trip-data-note" role="status">Preparing your travel brochure…</p>}>
            <TravelBrochure
              isIndia={isIndia}
              money={money}
              planner={planner}
              itinerary={itinerary}
              budget={budgetSummary}
              availablePlaces={brochurePlaces}
              events={tripEvents}
              destinationLocation={destinationLocation}
              onTogglePlace={toggleDiscoveryPlace}
              onMovePlace={moveTripPlace}
              onAddPlace={selectDiscoveryPlace}
              onUpdatePlanner={setPlanner}
            />
          </Suspense>
        )}
        {page === 'planner' && (
          <section className="section wrap page-section planner-page">
            <div className="planner-intro">
              <span className="eyebrow">A SMARTER WAY TO WANDER</span>
              <h1 className="page-title">
                Make room for <i>the good stuff.</i>
              </h1>
              <p className="page-lead">
                Your trip details, selected places and day plan stay together on this device.
              </p>
              <form
                className="planner-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (planner.returnDate < planner.date) {
                    setTripError('Return date must be on or after your departure date.');
                    return;
                  }
                  if (planner.interests.length === 0) {
                    setTripError('Choose at least one travel interest to shape your trip.');
                    return;
                  }
                  setTripError('');
                  setTripSaved(true);
                }}
              >
                <label>
                  Starting from
                  <input
                    required
                    value={planner.start}
                    onChange={(e) => updatePlanner({ start: e.target.value })}
                  />
                </label>
                <label>
                  Going to
                  <input
                    required
                    value={planner.destination}
                    onChange={(e) => updatePlanner({ destination: e.target.value })}
                  />
                </label>
                <label>
                  Departure date
                  <input
                    required
                    type="date"
                    min={today}
                    value={planner.date}
                    onChange={(e) => updatePlanner({ date: e.target.value })}
                  />
                </label>
                <label>
                  Return date
                  <input
                    required
                    type="date"
                    min={planner.date || today}
                    value={planner.returnDate}
                    onChange={(e) => updatePlanner({ returnDate: e.target.value })}
                  />
                </label>
                <label>
                  Arrival time
                  <input
                    type="time"
                    value={planner.arrivalTime}
                    onChange={(e) => updatePlanner({ arrivalTime: e.target.value })}
                  />
                </label>
                <label>
                  Departure time
                  <input
                    type="time"
                    value={planner.departureTime}
                    onChange={(e) => updatePlanner({ departureTime: e.target.value })}
                  />
                </label>
                <label>
                  Transport
                  <select
                    value={planner.transport}
                    onChange={(e) => updatePlanner({ transport: e.target.value })}
                  >
                    {['Train', 'Flight', 'Bus', 'Car', 'Other'].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Travellers
                  <div className="guest-select">
                    <button
                      type="button"
                      aria-label="Decrease travellers"
                      disabled={planner.travellers <= 1}
                      onClick={() => updatePlanner({ travellers: Math.max(1, planner.travellers - 1) })}
                    >
                      −
                    </button>
                    <b className="nums" aria-live="polite">
                      {planner.travellers}
                    </b>
                    <button
                      type="button"
                      aria-label="Increase travellers"
                      disabled={planner.travellers >= 12}
                      onClick={() => updatePlanner({ travellers: Math.min(12, planner.travellers + 1) })}
                    >
                      +
                    </button>
                  </div>
                </label>
                <label>
                  Total trip budget ({isIndia ? 'INR' : 'USD'})
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={planner.budget}
                    onChange={(e) => updatePlanner({ budget: e.target.value })}
                  />
                </label>
                <fieldset className="planner-interests span-two">
                  <legend>Travel interests <small>Choose any that appeal</small></legend>
                  <div className="chips">
                    {tripInterests.map((interest) => {
                      const selected = planner.interests.includes(interest);
                      return (
                        <button
                          type="button"
                          key={interest}
                          className={selected ? 'chip active' : 'chip'}
                          aria-pressed={selected}
                          onClick={() =>
                            updatePlanner({
                              interests: selected
                                ? planner.interests.filter((item) => item !== interest)
                                : [...planner.interests, interest],
                            })
                          }
                        >
                          {interest}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
                {tripError && (
                  <p className="planner-error span-two" role="alert">
                    {tripError}
                  </p>
                )}
                <button type="submit" className="button blue span-two">
                  Generate My Trip ↗
                </button>
                {tripSaved && (
                  <p className="success span-two" role="status">
                    Your {planner.destination} trip is saved on this device. The schedule below uses
                    selected places and clearly marked planning estimates.
                  </p>
                )}
              </form>
            </div>
            <div className="itinerary">
              <div className="itinerary-head">
                <div>
                  <span className="eyebrow">
                    YOUR {planner.destination.toUpperCase()} PLAN
                  </span>
                  <h2>
                    Days with <i>room to wander.</i>
                  </h2>
                </div>
                <span className="budget-pill">
                  Total budget <b className="nums">{money(budgetSummary.budget)}</b>
                </span>
              </div>
              <p className="trip-data-note">
                Times use your arrival/departure window. No opening hours or travel times are
                assumed unless map data provides them. Unknown visit lengths use a labelled
                90-minute planning slot.
              </p>
              {itinerary.days.map((tripDay) => (
                <section className="itinerary-day" key={tripDay.date || tripDay.index}>
                  <header>
                    <span className="eyebrow">DAY {String(tripDay.index).padStart(2, '0')}</span>
                    <b>{tripDay.date || 'Set trip dates to label this day'}</b>
                  </header>
                  {tripDay.items.length ? (
                    <div className="timeline">
                      {tripDay.items.map((place, index) => (
                        <article className="time-row itinerary-place" key={place.id}>
                          <time className="nums">
                            {formatTripTime(place.startMinutes)}
                            <small>to {formatTripTime(place.endMinutes)}</small>
                          </time>
                          <div>
                            <b>{place.name}</b>
                            <small>{place.category} · {place.address || place.city || 'Location unavailable'}</small>
                            <small>
                              {place.estimatedDuration ? 'Planning estimate · ' : ''}
                              {place.durationMinutes} min
                              {place.transferBufferMinutes ? ' · 30-min planning transfer buffer' : ''}
                            </small>
                            <small>{place.openingStatus}</small>
                          </div>
                          <div className="itinerary-place-actions">
                            <button type="button" aria-label={`Move ${place.name} earlier`} disabled={index === 0} onClick={() => moveTripPlace(place.id, -1)}>↑</button>
                            <button type="button" aria-label={`Move ${place.name} later`} disabled={index === tripDay.items.length - 1} onClick={() => moveTripPlace(place.id, 1)}>↓</button>
                            <button type="button" aria-label={`Remove ${place.name} from trip`} onClick={() => toggleDiscoveryPlace(place)}>×</button>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <p className="trip-data-note">No selected visits fit this day yet.</p>
                  )}
                </section>
              ))}
              {itinerary.unscheduled.length > 0 && (
                <p className="planner-error" role="status">
                  Not scheduled within these dates: {itinerary.unscheduled.map(({ place }) => place.name).join(', ')}.
                  Add time or dates to make room.
                </p>
              )}
              {budgetSummary.total === 0 ? (
                <p className="trip-data-note">No costs are entered yet, so the itinerary cannot be optimised against a price target.</p>
              ) : budgetSummary.remaining < 0 ? (
                <p className="planner-error" role="status">
                  Entered trip estimates are {money(Math.abs(budgetSummary.remaining))} over budget. Adjust estimates or trip details; prices are not verified.
                </p>
              ) : (
                <p className="trip-data-note">Itinerary costs use only your entered estimates; no unverified place prices are assumed.</p>
              )}
              {planner.selectedPlaces.length === 0 && (
                <p className="trip-data-note">
                  Search places on the Destinations page and select “Include in My Trip” to build
                  this schedule.
                </p>
              )}
              <section className="budget-planner" aria-labelledby="budget-title">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">ESTIMATES YOU CONTROL</span>
                    <h2 id="budget-title">A budget with <i>breathing room.</i></h2>
                  </div>
                  <span className="budget-pill">
                    {budgetSummary.remaining >= 0 ? 'Remaining' : 'Over budget'}{' '}
                    <b>{money(Math.abs(budgetSummary.remaining))}</b>
                  </span>
                </div>
                <div className="budget-estimate-grid">
                  {budgetSummary.expenses.map(({ category, amount }) => (
                    <label key={category}>
                      {category}
                      <input
                        aria-label={`${category} estimated expense`}
                        type="number"
                        min="0"
                        step="1"
                        value={category === 'Activities' ? (amount || '') : (planner.expenses?.[category] ?? '')}
                        placeholder={category === 'Activities' ? 'Add per-place estimates below' : 'Not estimated'}
                        disabled={category === 'Activities'}
                        onChange={(event) =>
                          updatePlanner({
                            expenses: { ...planner.expenses, [category]: event.target.value },
                          })
                        }
                      />
                      <small>{category === 'Activities' ? 'Calculated from selected-place estimates' : 'Estimate · not a confirmed price'}</small>
                    </label>
                  ))}
                </div>
                {planner.selectedPlaces.length > 0 && (
                  <div className="place-budget-estimates">
                    <h3>Activity estimates by selected place</h3>
                    <p className="trip-data-note">Enter amounts only when you have a reasonable estimate. Removing a place removes its estimate from the total.</p>
                    {planner.selectedPlaces.map((place) => (
                      <label key={place.id}>
                        <span>{place.name}</span>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          aria-label={`${place.name} estimated activity expense`}
                          value={planner.placeExpenses?.[place.id] ?? ''}
                          placeholder="Not estimated"
                          onChange={(event) =>
                            updatePlanner({
                              placeExpenses: { ...planner.placeExpenses, [place.id]: event.target.value },
                            })
                          }
                        />
                      </label>
                    ))}
                  </div>
                )}
                <p className="total-line">
                  Estimated total <b>{money(budgetSummary.total)}</b> ·{' '}
                  {money(budgetSummary.perTraveller)} per traveller ({planner.travellers})
                </p>
              </section>
            </div>
          </section>
        )}
        {page === 'trips' && (
          <section className="section wrap page-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">YOUR PLANS, ALL IN ONE PLACE</span>
                <h1 className="page-title">
                  The good stuff is <i>getting real.</i>
                </h1>
              </div>
              <button className="button blue" onClick={startNewTrip}>
                ＋ New trip
              </button>
            </div>
            <section className="trip-switcher" aria-labelledby="trip-switcher-title">
              <div className="trip-switcher-heading">
                <div>
                  <span className="eyebrow">SAVED ON THIS DEVICE</span>
                  <h2 id="trip-switcher-title">Your trips</h2>
                </div>
              </div>
              {(tripSnapshotError || savedTripRead.error) && (
                <p className="planner-error" role="alert">{tripSnapshotError || savedTripRead.error}</p>
              )}
              <div className="trip-switcher-list">
                {tripSnapshots.map((snapshot) => (
                  <button
                    type="button"
                    key={snapshot.tripId}
                    className={`trip-switch-card${snapshot.current ? ' is-current' : ''}`}
                    aria-current={snapshot.current ? 'true' : undefined}
                    disabled={snapshot.current}
                    onClick={() => switchTrip(snapshot)}
                  >
                    <span className="eyebrow">{snapshot.current ? 'CURRENT TRIP' : 'SAVED TRIP'}</span>
                    <b>{snapshot.planner.destination || 'Destination not set'}</b>
                    <small>
                      {snapshot.planner.date || 'Dates not set'}
                      {snapshot.planner.returnDate ? ` – ${snapshot.planner.returnDate}` : ''}
                    </small>
                    {!snapshot.current && <span className="trip-switch-action">Open this trip ↗</span>}
                  </button>
                ))}
              </div>
              {tripSnapshots.length === 1 && (
                <p className="trip-journal-note">Create another trip to keep this one separately saved on this device.</p>
              )}
            </section>
            <TripCountdown trip={planner} />
            <div className="trip-hero">
              {previousTripSlide !== null && (
                <Photo
                  key={`trip-image-previous-${previousTripSlide}`}
                  name={tripSlides[previousTripSlide].image}
                  alt=""
                  className={`hero-bg hero-bg-previous ${tripSlideDirection > 0 ? 'hero-slide-exit-left' : 'hero-slide-exit-right'}`}
                />
              )}
              <Photo
                key={`trip-image-${tripSlide}`}
                name={tripStory.image}
                alt={`${tripStory.city}, ${tripStory.region}`}
                className={`hero-bg hero-bg-current ${tripSlideDirection > 0 ? 'hero-slide-enter-right' : 'hero-slide-enter-left'}`}
              />
              <span className="hero-shade trip-shade" />
              <div key={tripStory.city} className="trip-overlay trip-copy-enter">
                <span className="eyebrow light">EDITORIAL INSPIRATION · SAMPLE STORY</span>
                <h2>
                  {tripStory.city} <i>{tripStory.region}</i>
                </h2>
                <p>
                  {tripStory.description}
                  <br />
                  <span>{tripStory.route}</span>
                </p>
                <small>This inspiration story is not part of your saved trip.</small>
              </div>
              <nav className="trip-controls" aria-label="Trip photos">
                <button
                  type="button"
                  className="trip-arrow"
                  aria-label="Previous trip photo"
                  onClick={() => switchTripSlide(-1)}
                >
                  ←
                </button>
                {tripSlides.map((photo, i) => (
                  <button
                    type="button"
                    key={photo.image}
                    className={tripSlide === i ? 'trip-dot active' : 'trip-dot'}
                    aria-label={`Show ${photo.city}, ${photo.region} photo`}
                    aria-pressed={tripSlide === i}
                    onClick={() => navigateTripSlide(i)}
                  />
                ))}
                <button
                  type="button"
                  className="trip-arrow"
                  aria-label="Next trip photo"
                  onClick={() => switchTripSlide(1)}
                >
                  →
                </button>
              </nav>
              <span className="trip-count" aria-hidden="true">
                0{tripSlide + 1} / 0{tripPhotos.length}
              </span>
            </div>
            <div className="trip-dashboard">
              <section className="trip-panel">
                <span className="eyebrow">YOUR SAVED ITINERARY</span>
                <h2>Your days at a glance</h2>
                {itinerary.days.map((tripDay) => (
                  <div className="snapshot" key={tripDay.date || tripDay.index}>
                    <b className="nums">{String(tripDay.index).padStart(2, '0')}</b>
                    <span>
                      {tripDay.date || `Day ${tripDay.index}`}
                      <small>{tripDay.items.map((place) => place.name).join(' · ') || 'No visits scheduled'}</small>
                    </span>
                    ↗
                  </div>
                ))}
                <button className="button white small" onClick={() => route('planner')}>Edit itinerary</button>
              </section>
              <section className="trip-panel">
                <span className="eyebrow">YOUR ENTERED ESTIMATES</span>
                <h2>Budget snapshot</h2>
                <div className="budget-bar">
                  {budgetSummary.expenses.slice(0, 4).map(({ category, amount }) => (
                    <i
                      key={category}
                      title={`${category}: ${money(amount)}`}
                      style={{ flex: Math.max(amount, 1) }}
                    />
                  ))}
                </div>
                <div className="budget-legend">
                  {budgetSummary.expenses.map(({ category, amount }) => (
                    <span key={category}>{category} <b>{amount ? money(amount) : 'Not entered'}</b></span>
                  ))}
                </div>
                <p className="total-line">
                  Estimated total <b className="nums">{money(budgetSummary.total)}</b> ·{' '}
                  {budgetSummary.remaining >= 0 ? money(budgetSummary.remaining) : `${money(Math.abs(budgetSummary.remaining))} over budget`} remaining
                </p>
                <button className="button white small" onClick={() => route('planner')}>Edit budget</button>
              </section>
              <section className="trip-panel">
                <span className="eyebrow">TRIP DETAILS</span>
                <h2>{planner.destination || 'Destination not set'}</h2>
                <div className="doc-item">
                  <span>{planner.start || 'Starting point not set'} → {planner.destination || 'Destination not set'}<small>{planner.transport} · {planner.travellers} traveller{planner.travellers === 1 ? '' : 's'}</small></span>
                </div>
                <div className="doc-item">
                  <span>{planner.date || 'Start date not set'}{planner.returnDate ? ` – ${planner.returnDate}` : ''}<small>{planner.arrivalTime} arrival · {planner.departureTime} departure</small></span>
                </div>
                <button className="button white small" onClick={() => route('planner')}>Edit trip details</button>
              </section>
              <section className="trip-panel">
                <span className="eyebrow">TRIP COMPANION</span>
                <h2>Ask from your <i>own trip context.</i></h2>
                <p className="page-lead">Offline answers use only your saved places, schedule and estimates.</p>
                <a className="button blue" href="#brochure">Open your travel brochure ↗</a>
              </section>
            </div>
            <TripJournal
              key={planner.tripId}
              tripId={planner.tripId}
              plannedBudget={budgetSummary.budget}
              money={money}
            />
            <TripCompanion
              planner={planner}
              itinerary={itinerary}
              budget={budgetSummary}
              availablePlaces={brochurePlaces}
              onAddPlace={selectDiscoveryPlace}
              money={money}
            />
            <div className="whatif-card">
              <div>
                <span className="eyebrow">PLANS CHANGE. THAT IS PART OF IT.</span>
                <h2>
                  What if the day <i>takes a turn?</i>
                </h2>
                <p>Preview a change against your saved itinerary before deciding whether to apply it.</p>
              </div>
              <button className="button blue" onClick={() => route('whatif')}>
                Open trip simulator ↗
              </button>
            </div>
          </section>
        )}
        {page === 'whatif' && (
          <section className="section wrap page-section">
            <span className="eyebrow">A PLAN WITH WIGGLE ROOM</span>
            <h1 className="page-title">
              What if <i>something changes?</i>
            </h1>
            <p className="page-lead">
              Explore a deterministic alternative using your saved places and trip times. The current plan stays untouched until you confirm.
            </p>
            <form className="whatif-form" onSubmit={previewWhatIf}>
              <label>
                Simulate
                <select value={scenario} onChange={(event) => { setScenario(event.target.value); setWhatIfPlaceId(''); setWhatIfPreview(null); }}>
                  {['Arrive late', 'Skip a destination', 'Add a destination', 'Rain plan', 'Change travel date'].map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              {scenario === 'Arrive late' && (
                <label>
                  Arrival delay (minutes)
                  <input type="number" min="15" max="720" step="15" value={whatIfDelay} onChange={(event) => setWhatIfDelay(Number(event.target.value))} />
                </label>
              )}
              {scenario === 'Skip a destination' && (
                <label>
                  Selected place
                  <select value={whatIfPlaceId || planner.selectedPlaces[0]?.id || ''} onChange={(event) => setWhatIfPlaceId(event.target.value)}>
                    <option value="">Choose a selected place</option>
                    {planner.selectedPlaces.map((place) => <option value={place.id} key={place.id}>{place.name}</option>)}
                  </select>
                </label>
              )}
              {scenario === 'Add a destination' && (
                <label>
                  Available place
                  <select value={whatIfPlaceId} onChange={(event) => setWhatIfPlaceId(event.target.value)}>
                    <option value="">Choose an available place</option>
                    {brochurePlaces.filter((place) => !planner.selectedPlaces.some((selected) => isSamePlace(selected, place))).map((place) => <option value={place.id} key={place.id}>{place.name}</option>)}
                  </select>
                </label>
              )}
              {scenario === 'Change travel date' && (
                <label>
                  Move both dates by days
                  <input type="number" min="1" max="30" value={whatIfDateShift} onChange={(event) => setWhatIfDateShift(Number(event.target.value))} />
                </label>
              )}
              {scenario === 'Rain plan' && <p className="trip-data-note">Weather is not connected. This scenario only removes places explicitly named as outdoors/nature; confirm local conditions independently.</p>}
              <button type="submit" className="button blue">Preview change ↗</button>
            </form>
            {tripError && <p className="planner-error" role="alert">{tripError}</p>}
            <div className="diff-grid">
              <section>
                <span className="eyebrow">CURRENT · SAVED TRIP</span>
                <h2>{planner.destination || 'Destination not set'}</h2>
                {itinerary.days.map((tripDay) => (
                  <article className="whatif-day" key={tripDay.date || tripDay.index}>
                    <b>Day {tripDay.index} · {tripDay.date || 'Date not set'}</b>
                    {tripDay.items.map((place) => <div className="time-row" key={place.id}><time>{formatTripTime(place.startMinutes)}</time><b>{place.name}</b><small>{place.durationMinutes} min{place.estimatedDuration ? ' planning estimate' : ''}</small></div>)}
                  </article>
                ))}
                {!planner.selectedPlaces.length && <p className="trip-data-note">Add selected places to preview itinerary changes.</p>}
              </section>
              <section className="simulated">
                <span className="eyebrow">PROPOSED · NOT APPLIED</span>
                <h2>{whatIfPreview ? whatIfPreview.scenario : 'Your preview will appear here'}</h2>
                {whatIfPreview ? (
                  <>
                    <ul>{whatIfPreview.changes.map((change) => <li key={change}>{change}</li>)}</ul>
                    {whatIfPreview.affected.length > 0 && <p>Affected: {whatIfPreview.affected.map((place) => place.name).join(', ')}</p>}
                    {whatIfPreview.itinerary.days.map((tripDay) => (
                      <article className="whatif-day" key={tripDay.date || tripDay.index}>
                        <b>Day {tripDay.index} · {tripDay.date || 'Date not set'}</b>
                        {tripDay.items.map((place) => <div className="time-row" key={place.id}><time>{formatTripTime(place.startMinutes)}</time><b>{place.name}</b><small>{place.durationMinutes} min{place.estimatedDuration ? ' planning estimate' : ''}</small></div>)}
                      </article>
                    ))}
                    {whatIfPreview.itinerary.unscheduled.length > 0 && <p>Needs more time: {whatIfPreview.itinerary.unscheduled.map(({ place }) => place.name).join(', ')}.</p>}
                  </>
                ) : <p className="trip-data-note">Choose a scenario and preview it. No original trip data changes until you confirm.</p>}
              </section>
            </div>
            {whatIfPreview && (
              <div className="whatif-actions">
                <button type="button" className="button white" onClick={() => setWhatIfPreview(null)}>Discard preview</button>
                <button type="button" className="button blue" onClick={confirmWhatIf}>Confirm and update My Trip</button>
              </div>
            )}
          </section>
        )}
        {![
          'home',
          'destinations',
          'destination-detail',
          'stays',
          'experiences',
          'brochure',
          'planner',
          'trips',
          'whatif',
        ].includes(page) && (
          <section className="section wrap page-section">
            <h1 className="page-title">Page not found.</h1>
            <a href="#home" className="button blue">
              Back to discover
            </a>
          </section>
        )}
      </main>
      <footer className="footer">
        <a href="#home" className="brand" onClick={() => setMobileOpen(false)}>
          <span className="compass">✣</span> TRAVORA
        </a>
        <span>Go beyond the ordinary.</span>
        <div>
          {navItems.map(([label, id]) => (
            <a href={`#${id}`} key={id} onClick={() => setMobileOpen(false)}>
              {label}
            </a>
          ))}
        </div>
        <small>© 2026 TRAVORA · MADE FOR THE JOURNEY</small>
      </footer>
      {!region && (
        <div className="region-backdrop" role="presentation">
          <section
            className="region-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="region-title"
          >
            <span className="eyebrow">LET’S MAKE THIS FEEL LOCAL</span>
            <h2 id="region-title">
              Where do you <i>live?</i>
            </h2>
            <p>
              Choose your home region to see relevant destinations and prices in your currency. You
              can change this any time.
            </p>
            <div className="region-options">
              <button onClick={() => chooseRegion('india')}>
                <span>🇮🇳</span>
                <b>India</b>
                <small>Indian destinations · Indian Rupee (₹)</small>
                <em>Choose India ↗</em>
              </button>
              <button onClick={() => chooseRegion('international')}>
                <span>🌍</span>
                <b>Outside India</b>
                <small>International destinations · US Dollar ($)</small>
                <em>Choose international ↗</em>
              </button>
            </div>
          </section>
        </div>
      )}
      {modal && (
        <div className="modal-backdrop" role="presentation" onClick={() => setModal('')}>
          <section
            className="dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="close" aria-label="Close dialog" onClick={() => setModal('')}>
              ×
            </button>
            {modal === 'book' &&
              (confirm ? (
                <div className="confirm">
                  <span className="confirm-icon">✓</span>
                  <span className="eyebrow">YOU ARE GOING PLACES</span>
                  <h2 id="dialog-title">
                    Your trip is <i>saved.</i>
                  </h2>
                  <p>
                    {picked.name} · {booking.guests} travellers · estimated total{' '}
                    <b className="nums">{money(total)}</b>
                  </p>
                  <p className="muted">
                    This demo saved your reservation details in this page only. No payment or
                    booking was made.
                  </p>
                  <button
                    className="button blue"
                    onClick={() => {
                      setModal('');
                      route('trips');
                    }}
                  >
                    See My Trips ↗
                  </button>
                </div>
              ) : (
                <div>
                  <span className="eyebrow">QUICK BOOK · FLEXIBLE PLANNING</span>
                  <h2 id="dialog-title">{picked.name}</h2>
                  <p className="muted">{picked.route}</p>
                  <div className="route-highlights">
                    <span>✦ {picked.rating} guest rating</span>
                    <span>◷ {picked.days} days</span>
                    <span>⌖ {picked.place}</span>
                  </div>
                  <label className="dialog-label">
                    Departure date
                    <input
                      id="booking-date"
                      required
                      min={today}
                      type="date"
                      value={booking.date}
                      onChange={(e) => setBooking({ ...booking, date: e.target.value })}
                    />
                  </label>
                  <div className="dialog-label">
                    Travellers{' '}
                    <div className="stepper">
                      <button
                        type="button"
                        aria-label="Decrease travellers"
                        disabled={booking.guests <= 1}
                        onClick={() =>
                          setBooking({ ...booking, guests: Math.max(1, booking.guests - 1) })
                        }
                      >
                        −
                      </button>
                      <b className="nums" aria-live="polite">
                        {booking.guests}
                      </b>
                      <button
                        type="button"
                        aria-label="Increase travellers"
                        disabled={booking.guests >= 12}
                        onClick={() =>
                          setBooking({ ...booking, guests: Math.min(12, booking.guests + 1) })
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <label className="transfer">
                    <input
                      type="checkbox"
                      checked={booking.transfer}
                      onChange={(e) => setBooking({ ...booking, transfer: e.target.checked })}
                    />{' '}
                    Add round-trip transfer{' '}
                    <b className="nums">+{money(isIndia ? 1200 : 85)} / person</b>
                  </label>
                  <div className="price-total">
                    <span>
                      Estimated trip total
                      <small>
                        {money(picked.price)} × {booking.guests}{' '}
                        {booking.transfer ? '+ transfer' : ''}
                      </small>
                    </span>
                    <b className="nums">{money(total)}</b>
                  </div>
                  <button
                    className="button blue full"
                    onClick={(e) => {
                      if (
                        e.currentTarget
                          .closest('.dialog')
                          ?.querySelector('#booking-date')
                          ?.reportValidity()
                      )
                        setConfirm(true);
                    }}
                  >
                    Reserve this trip ↗
                  </button>
                  <small className="muted">Sample reservation only. No payment is collected.</small>
                </div>
              ))}
            {modal === 'login' && (
              <form
                className="demo-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  setLoginNotice('Sign-in is a prototype. Account services are not connected yet.');
                }}
              >
                <span className="eyebrow">WELCOME BACK</span>
                <h2 id="dialog-title">
                  Your next chapter <i>starts here.</i>
                </h2>
                <label className="dialog-label">
                  Email
                  <input required type="email" placeholder="you@example.com" autoComplete="email" />
                </label>
                <label className="dialog-label">
                  Password
                  <input
                    required
                    type="password"
                    minLength="8"
                    placeholder="Your password"
                    autoComplete="current-password"
                  />
                </label>
                <button type="submit" className="button blue full">
                  Continue
                </button>
                {loginNotice && (
                  <p className="success" role="status">
                    {loginNotice}
                  </p>
                )}
                <small className="muted">
                  Sign-in is a visual demo; accounts are not connected.
                </small>
              </form>
            )}
            {modal === 'share' && (
              <div>
                <span className="eyebrow">TRAVEL IS BETTER TOGETHER</span>
                <h2 id="dialog-title">Share your trip</h2>
                <p className="muted">
                  Copy this local demo link. Group collaboration is a preview; shared trip data is
                  not connected.
                </p>
                <label className="dialog-label">
                  Trip link
                  <input
                    readOnly
                    value={`${window.location.origin}/#trips`}
                    onFocus={(e) => e.currentTarget.select()}
                  />
                </label>
                <button type="button" className="button blue full" onClick={copyTripLink}>
                  Copy invite link
                </button>
                {copyNotice && (
                  <p className="success" role="status">
                    {copyNotice}
                  </p>
                )}
              </div>
            )}
          </section>
        </div>
      )}
      {lightbox && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Destination photo gallery"
          onClick={() => setLightbox(null)}
        >
          <button className="close light-close" aria-label="Close gallery">
            ×
          </button>
          <button
            className="light-prev"
            aria-label="Previous photo"
            onClick={(e) => {
              e.stopPropagation();
              setLightbox((current) => ({
                ...current,
                index: (current.index + current.items.length - 1) % current.items.length,
              }));
            }}
          >
            ←
          </button>
          <div className="lightbox-image" onClick={(e) => e.stopPropagation()}>
            <Photo
              name={lightboxItem?.image || 'coast'}
              alt={lightboxItem?.place || 'Travel destination'}
            />
            <p>
              {lightboxItem?.name} · {lightboxItem?.place}
            </p>
          </div>
          <button
            className="light-next"
            aria-label="Next photo"
            onClick={(e) => {
              e.stopPropagation();
              setLightbox((current) => ({
                ...current,
                index: (current.index + 1) % current.items.length,
              }));
            }}
          >
            →
          </button>
        </div>
      )}
    </>
  );
}
export default App;
