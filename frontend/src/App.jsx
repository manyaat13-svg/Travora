import { useEffect, useMemo, useState } from 'react';
import TravelBrochure from './Brochure.jsx';
import './App.css';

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
const navItems = [
  ['Discover', 'home'],
  ['Destinations', 'destinations'],
  ['Stays', 'stays'],
  ['Experiences', 'experiences'],
  ['Brochure', 'brochure'],
  ['My Trips', 'trips'],
];
const localDate = new Date();
localDate.setMinutes(localDate.getMinutes() - localDate.getTimezoneOffset());
const today = localDate.toISOString().slice(0, 10);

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
  const money = (amount) =>
    new Intl.NumberFormat(isIndia ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency: isIndia ? 'INR' : 'USD',
      maximumFractionDigits: 0,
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
    setPlanner((old) => ({
      ...old,
      start: value === 'india' ? 'Delhi' : 'Athens',
      destination: value === 'india' ? 'Jaipur' : 'Paros',
      budget: value === 'india' ? '25000' : '1500',
      transport: value === 'india' ? 'Train' : 'Ferry',
      interest: value === 'india' ? 'Cultural' : 'Sea, local food & slow mornings',
    }));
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
    [stayType, setStayType] = useState('All stays'),
    [mapMode, setMapMode] = useState(false),
    [guestCount, setGuestCount] = useState(2);
  const [experienceType, setExperienceType] = useState('All experiences'),
    [copyNotice, setCopyNotice] = useState(''),
    [loginNotice, setLoginNotice] = useState(''),
    [day, setDay] = useState(1),
    [scenario, setScenario] = useState('Train Delayed'),
    [tripSaved, setTripSaved] = useState(false);
  const [stayDates, setStayDates] = useState({ checkIn: '', checkOut: '' }),
    [stayRating, setStayRating] = useState(0),
    [stayAmenities, setStayAmenities] = useState([]),
    [stayNotice, setStayNotice] = useState('');
  const budgetOptions = isIndia ? [12000, 25000, 40000] : [1200, 1600, 2000];
  const budgetIsPreset = [isIndia ? 50000 : 2500, ...budgetOptions].includes(budget);
  const [planner, setPlanner] = useState({
    start: localStorage.getItem('travora-region') === 'india' ? 'Delhi' : 'Athens',
    destination: localStorage.getItem('travora-region') === 'india' ? 'Jaipur' : 'Paros',
    date: '',
    returnDate: '',
    budget: localStorage.getItem('travora-region') === 'india' ? '25000' : '1500',
    transport: localStorage.getItem('travora-region') === 'india' ? 'Train' : 'Ferry',
    interest:
      localStorage.getItem('travora-region') === 'india'
        ? 'Cultural'
        : 'Sea, local food & slow mornings',
  });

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
  const itineraryDays = isIndia
    ? [
        [
          ['08:00', 'Breakfast at the old city market', 'Local walk · 10 min', money(350)],
          ['10:00', 'Explore Amber Fort', 'Cab · 25 min', money(500)],
          ['13:00', 'Rajasthani thali lunch', 'Lunch · 1 hr', money(650)],
          ['16:30', 'Sunset at Hawa Mahal', 'Local walk · 15 min', 'Free'],
        ],
        [
          ['09:00', 'Chai and kachori breakfast', 'Walk · 8 min', money(250)],
          ['11:00', 'Browse Johari Bazaar', 'Market · 90 min', 'Free'],
          ['14:00', 'City Palace visit', 'Auto · 15 min', money(700)],
          ['17:00', 'Jal Mahal at golden hour', 'Cab · 20 min', money(400)],
        ],
        [
          ['09:30', 'Slow morning at a local café', 'Walk · 10 min', money(450)],
          ['12:00', 'Block printing workshop', 'Car · 20 min', money(1200)],
          ['15:00', 'Albert Hall Museum', 'Auto · 15 min', money(300)],
          ['19:00', 'Dinner in the Pink City', 'Dinner · 90 min', money(900)],
        ],
      ]
    : [
        [
          ['09:00', 'Coffee & pastry by the port', 'Easy walk · 15 min', money(18)],
          ['11:00', 'Ferry to the old town', 'Ferry · 35 min', money(24)],
          ['13:00', 'A table in the shade', 'Lunch · 1 hr 20', money(32)],
          ['16:30', 'Swim at the tucked-away cove', 'Walk · 12 min', 'Free'],
        ],
        [
          ['09:30', 'Market breakfast', 'Walk · 8 min', money(22)],
          ['11:00', 'Coastal path to the lookout', 'Walk · 45 min', 'Free'],
          ['14:00', 'Long lunch with a view', 'Lunch · 90 min', money(38)],
          ['17:00', 'Golden hour boat ride', 'Boat · 1 hr', money(45)],
        ],
        [
          ['10:00', 'Slow morning & local bakery', 'Walk · 10 min', money(15)],
          ['12:00', 'Visit a hillside village', 'Bus · 25 min', money(8)],
          ['15:00', 'Choose your own cove', 'Ferry · 20 min', money(20)],
          ['19:00', 'Last-night dinner', 'Dinner · 2 hr', money(48)],
        ],
      ];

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
                          setPlanner((old) => ({ ...old, interest: e[0] }));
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
          </section>
        )}
        {page === 'brochure' && <TravelBrochure isIndia={isIndia} money={money} />}
        {page === 'planner' && (
          <section className="section wrap page-section planner-page">
            <div className="planner-intro">
              <span className="eyebrow">A SMARTER WAY TO WANDER</span>
              <h1 className="page-title">
                Make room for <i>the good stuff.</i>
              </h1>
              <p className="page-lead">
                Shape a trip around your dates, pace and budget. This local preview uses sample
                itinerary content; live planning services are not connected.
              </p>
              <form
                className="planner-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  setTripSaved(true);
                }}
              >
                <label>
                  Starting from
                  <input
                    required
                    value={planner.start}
                    onChange={(e) => setPlanner({ ...planner, start: e.target.value })}
                  />
                </label>
                <label>
                  Going to
                  <input
                    required
                    value={planner.destination}
                    onChange={(e) => setPlanner({ ...planner, destination: e.target.value })}
                  />
                </label>
                <label>
                  Departure date
                  <input
                    required
                    type="date"
                    min={today}
                    value={planner.date}
                    onChange={(e) => setPlanner({ ...planner, date: e.target.value })}
                  />
                </label>
                <label>
                  Return date
                  <input
                    required
                    type="date"
                    min={planner.date || today}
                    value={planner.returnDate}
                    onChange={(e) => setPlanner({ ...planner, returnDate: e.target.value })}
                  />
                </label>
                <label>
                  Arrival time
                  <input type="time" defaultValue="10:30" />
                </label>
                <label>
                  Departure time
                  <input type="time" defaultValue="18:00" />
                </label>
                <label>
                  Transport
                  <select
                    value={planner.transport}
                    onChange={(e) => setPlanner({ ...planner, transport: e.target.value })}
                  >
                    {(isIndia
                      ? ['Train', 'Car', 'Flight', 'Bus']
                      : ['Ferry', 'Train', 'Car', 'Flight']
                    ).map((x) => (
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
                      aria-label="Increase travellers"
                      disabled={guestCount >= 12}
                      onClick={() => setGuestCount(Math.min(12, guestCount + 1))}
                    >
                      +
                    </button>
                  </div>
                </label>
                <label>
                  Budget per person ({isIndia ? '₹' : '$'})
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={planner.budget}
                    onChange={(e) => setPlanner({ ...planner, budget: e.target.value })}
                  />
                </label>
                <label className="span-two">
                  What are you into?
                  <select
                    value={planner.interest}
                    onChange={(e) => setPlanner({ ...planner, interest: e.target.value })}
                  >
                    {(isIndia
                      ? [
                          'Cultural',
                          'Local Food',
                          'Adventure',
                          'Markets & Shopping',
                          'Events & Festivals',
                          'Hidden Gems',
                        ]
                      : [
                          'Sea, local food & slow mornings',
                          'Culture & architecture',
                          'Hiking & nature',
                          'A little of everything',
                          'Local Food',
                          'Adventure',
                          'Cultural',
                          'Markets & Shopping',
                          'Events & Festivals',
                          'Hidden Gems',
                        ]
                    ).map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
                <button type="submit" className="button blue span-two">
                  Build my trip plan ↗
                </button>
                {tripSaved && (
                  <p className="success span-two" role="status">
                    Your {planner.destination} sample outline is ready below. No live itinerary has
                    been generated.
                  </p>
                )}
              </form>
            </div>
            <div className="itinerary">
              <div className="itinerary-head">
                <div>
                  <span className="eyebrow">
                    YOUR {planner.destination.toUpperCase()} SAMPLE OUTLINE
                  </span>
                  <h2>
                    Easy days, <i>well spent.</i>
                  </h2>
                </div>
                <span className="budget-pill">
                  Est. <b className="nums">{money(Number(planner.budget) || 0)}</b> / person
                </span>
              </div>
              <div className="chips">
                {[1, 2, 3].map((n) => (
                  <button
                    type="button"
                    key={n}
                    className={day === n ? 'chip active' : 'chip'}
                    aria-pressed={day === n}
                    onClick={() => setDay(n)}
                  >
                    Day {n}
                  </button>
                ))}
              </div>
              <div className="timeline">
                {itineraryDays[day - 1].map((x) => (
                  <div className="time-row" key={x[0]}>
                    <time className="nums">{x[0]}</time>
                    <div>
                      <b>{x[1]}</b>
                      <small>{x[2]}</small>
                    </div>
                    <b className="nums">{x[3]}</b>
                  </div>
                ))}
              </div>
              <div className="mini-route">
                <svg viewBox="0 0 400 120" role="img" aria-label="Illustrative sample route map">
                  <path
                    d="M25 85 C95 10 135 110 210 55 S320 15 375 75"
                    fill="none"
                    stroke="#3867D6"
                    strokeWidth="4"
                    strokeDasharray="8 7"
                  />
                  <circle cx="25" cy="85" r="8" />
                  <circle cx="210" cy="55" r="8" />
                  <circle cx="375" cy="75" r="8" />
                </svg>
                <span>Sample daily route · {planner.transport} + local walks</span>
              </div>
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
              <button className="button blue" onClick={() => route('planner')}>
                ＋ New trip
              </button>
            </div>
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
                <span className="eyebrow light">DESTINATION SPOTLIGHT · {tripStory.country}</span>
                <h2>
                  {tripStory.city} <i>{tripStory.region}</i>
                </h2>
                <p>
                  {tripStory.description}
                  <br />
                  <span>{tripStory.route}</span>
                </p>
                <button
                  className="button white"
                  onClick={() => (setCopyNotice(''), setModal('share'))}
                >
                  Share trip ↗
                </button>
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
                <span className="eyebrow">A LITTLE PREVIEW</span>
                <h2>Your days at a glance</h2>
                {(isIndia
                  ? ['Day 1 · Arrive in Kochi', 'Day 2 · Alappuzha backwaters', 'Day 3 · Kumarakom']
                  : [
                      'Day 1 · Arrive in Paros',
                      'Day 2 · Naoussa & the north coast',
                      'Day 3 · Ferry to Naxos',
                    ]
                ).map((x, i) => (
                  <div className="snapshot" key={x}>
                    <b className="nums">0{i + 1}</b>
                    <span>
                      {x}
                      <small>
                        {
                          [
                            'Check in · waterfront wander',
                            'Swim, stroll, seaside dinner',
                            'Harbour lunch · sunset arrival',
                          ][i]
                        }
                      </small>
                    </span>
                    ↗
                  </div>
                ))}
              </section>
              <section className="trip-panel">
                <span className="eyebrow">THE SPENDY BITS</span>
                <h2>Budget snapshot</h2>
                <div className="budget-bar">
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                <div className="budget-legend">
                  <span>
                    Stays <b>{money(isIndia ? 42000 : 1240)}</b>
                  </span>
                  <span>
                    Getting around <b>{money(isIndia ? 13000 : 380)}</b>
                  </span>
                  <span>
                    Experiences <b>{money(isIndia ? 18000 : 510)}</b>
                  </span>
                  <span>
                    Food & extras <b>{money(isIndia ? 16000 : 470)}</b>
                  </span>
                </div>
                <p className="total-line">
                  Estimated total <b className="nums">{money(isIndia ? 89000 : 2600)}</b>
                </p>
              </section>
              <section className="trip-panel">
                <span className="eyebrow">READY WHEN YOU ARE</span>
                <h2>Passes & notes</h2>
                <div className="doc-item">
                  ✈{' '}
                  <span>
                    {isIndia ? 'Train' : 'Ferry'} tickets<small>Sample trip document</small>
                  </span>
                  <b>Demo</b>
                </div>
                <div className="doc-item">
                  ⌂{' '}
                  <span>
                    Stay details
                    <small>{isIndia ? 'Alappuzha · 3 nights' : 'Paros · 3 nights'}</small>
                  </span>
                  <b>Demo</b>
                </div>
                <div className="doc-item">
                  ✎{' '}
                  <span>
                    Group notes<small>Local preview · not shared</small>
                  </span>
                  <b>Demo</b>
                </div>
              </section>
              <section className="trip-panel">
                <span className="eyebrow">YOUR CREW</span>
                <h2>Plan it together</h2>
                <p className="page-lead">
                  Share the outline so everyone can add a favourite stop. Collaboration is shown as
                  a local demo.
                </p>
                <button
                  className="button blue"
                  onClick={() => (setCopyNotice(''), setModal('share'))}
                >
                  Invite your people ↗
                </button>
              </section>
            </div>
            <div className="whatif-card">
              <div>
                <span className="eyebrow">PLANS CHANGE. THAT IS PART OF IT.</span>
                <h2>
                  What if the day <i>takes a turn?</i>
                </h2>
                <p>Try a scenario and see a sample schedule adjustment.</p>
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
              Explore a sample adjustment. No live weather or transport data is connected.
            </p>
            <div className="chips scenario-chips">
              {['Train Delayed', 'Rain Forecast', 'Skip a Stop', 'Add a Place'].map((s) => (
                <button
                  className={scenario === s ? 'chip active' : 'chip'}
                  key={s}
                  onClick={() => setScenario(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="diff-grid">
              <section>
                <span className="eyebrow">BEFORE</span>
                <h2>Original day</h2>
                <div className="time-row">
                  <time className="nums">09:00</time>
                  <b>Train to the coast</b>
                  <b>On time</b>
                </div>
                <div className="time-row">
                  <time className="nums">11:00</time>
                  <b>Harbour walk</b>
                  <b>90 min</b>
                </div>
                <div className="time-row">
                  <time className="nums">13:00</time>
                  <b>Lunch by the water</b>
                  <b>{money(32)}</b>
                </div>
              </section>
              <section className="simulated">
                <span className="eyebrow">SIMULATED · {scenario.toUpperCase()}</span>
                <h2>A softer plan</h2>
                {(scenario === 'Train Delayed'
                  ? [
                      ['10:00', 'Later train · coffee nearby', '+60 min'],
                      ['12:00', 'Harbour walk, shortened', '60 min'],
                      ['13:30', 'Lunch reservation moved', 'No extra fee'],
                    ]
                  : scenario === 'Rain Forecast'
                    ? [
                        ['09:30', 'Covered market visit', 'Indoors'],
                        ['11:30', 'Gallery & little bookshop', 'Dry route'],
                        ['13:30', 'Cosy lunch spot', money(32)],
                      ]
                    : scenario === 'Skip a Stop'
                      ? [
                          ['09:00', 'Head straight to the coast', 'Earlier ferry'],
                          ['11:00', 'Extra cove time', '+90 min'],
                          ['13:00', 'Lunch by the water', money(32)],
                        ]
                      : [
                          ['09:00', 'Train to the coast', 'On time'],
                          ['11:00', 'Add the lighthouse lookout', '+45 min'],
                          ['13:30', 'Lunch by the water', money(32)],
                        ]
                ).map((r) => (
                  <div className="time-row" key={r[0]}>
                    <time className="nums">{r[0]}</time>
                    <b>{r[1]}</b>
                    <b>{r[2]}</b>
                  </div>
                ))}
              </section>
            </div>
            <button className="button blue" onClick={() => route('planner')}>
              Use this as a starting point ↗
            </button>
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
