export const expenseCategories = [
  'Accommodation',
  'Transport',
  'Food',
  'Activities',
  'Shopping',
  'Other',
];

const dayLabels = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const toMinutes = (time, fallback) => {
  if (!/^\d{2}:\d{2}$/.test(time || '')) return fallback;
  const [hours, minutes] = time.split(':').map(Number);
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : fallback;
};

function durationMinutes(place) {
  const value = place.durationMinutes ?? place.duration;
  if (Number.isFinite(Number(value)) && Number(value) > 0) return Number(value);
  const text = String(value || '');
  const range = text.match(/(\d+(?:\.\d+)?)\s*(?:-|–|to)\s*(\d+(?:\.\d+)?)\s*(h|hr|hour|min)/i);
  if (range) {
    const midpoint = (Number(range[1]) + Number(range[2])) / 2;
    return Math.round(midpoint * (/^h/i.test(range[3]) ? 60 : 1));
  }
  const amount = text.match(/(\d+(?:\.\d+)?)\s*(h|hr|hour|min)/i);
  if (amount) return Math.round(Number(amount[1]) * (/^h/i.test(amount[2]) ? 60 : 1));
  return 90;
}

function openIntervals(openingHours, date) {
  if (!openingHours || !date) return null;
  if (openingHours.trim() === '24/7') return [[0, 1440]];
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  const dayIndex = (weekday + 6) % 7;
  const intervals = [];
  for (const rule of openingHours.split(';').map((part) => part.trim())) {
    const match = rule.match(
      /^(Mo|Tu|We|Th|Fr|Sa|Su)(?:-(Mo|Tu|We|Th|Fr|Sa|Su))?\s+(\d{1,2}:\d{2})-(\d{1,2}:\d{2})$/,
    );
    if (!match) return null;
    const first = dayLabels.indexOf(match[1]);
    const last = dayLabels.indexOf(match[2] || match[1]);
    const matchesDay =
      first <= last ? dayIndex >= first && dayIndex <= last : dayIndex >= first || dayIndex <= last;
    if (!matchesDay) continue;
    const start = toMinutes(match[3], -1);
    const end = toMinutes(match[4], -1);
    if (start < 0 || end <= start) return null;
    intervals.push([start, end]);
  }
  return intervals;
}

function openingCheck(place, date, start, duration) {
  if (!place.openingHours) return 'Opening hours unavailable';
  const intervals = openIntervals(place.openingHours, date);
  if (!intervals) return 'Opening hours listed; schedule format needs checking';
  return intervals.some(([opens, closes]) => start >= opens && start + duration <= closes)
    ? 'Fits listed opening hours'
    : 'Does not fit listed opening hours';
}

function findOpeningSlot(place, date, start, duration, end) {
  if (!place.openingHours) return { start, status: 'Opening hours unavailable' };
  const intervals = openIntervals(place.openingHours, date);
  if (!intervals) return { start, status: 'Opening hours listed; schedule format needs checking' };
  for (const [opens, closes] of intervals) {
    const candidate = Math.max(start, opens);
    if (candidate + duration <= closes && candidate + duration <= end) {
      return { start: candidate, status: openingCheck(place, date, candidate, duration) };
    }
  }
  return null;
}

function distanceMeters(first, second) {
  if (!first?.location || !second?.location) return Infinity;
  const radians = (value) => (value * Math.PI) / 180;
  const lat1 = radians(first.location.lat);
  const lat2 = radians(second.location.lat);
  const dLat = lat2 - lat1;
  const dLng = radians(second.location.lng - first.location.lng);
  const value =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

function orderByDistance(places) {
  const remaining = [...places];
  const ordered = [];
  let current = remaining.shift();
  if (!current) return ordered;
  ordered.push(current);
  while (remaining.length) {
    let nearestIndex = -1;
    let nearestDistance = Infinity;
    remaining.forEach((place, index) => {
      const distance = distanceMeters(current, place);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });
    if (nearestIndex < 0 || !Number.isFinite(nearestDistance)) {
      ordered.push(...remaining);
      break;
    }
    [current] = remaining.splice(nearestIndex, 1);
    ordered.push(current);
  }
  return ordered;
}

export function getTripDayCount(trip) {
  if (!trip.date || !trip.returnDate) return 1;
  const start = Date.parse(`${trip.date}T00:00:00Z`);
  const end = Date.parse(`${trip.returnDate}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return 1;
  return Math.floor((end - start) / 86400000) + 1;
}

function dateDayNumber(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
  const timestamp = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value
    ? timestamp / 86400000
    : null;
}

export function getTripCountdown(trip, now = new Date()) {
  if (!trip?.date) return { status: 'empty' };
  const departureDay = dateDayNumber(trip.date);
  const returnDay = trip.returnDate ? dateDayNumber(trip.returnDate) : null;
  if (
    departureDay === null ||
    (trip.returnDate && returnDay === null) ||
    (returnDay !== null && returnDay < departureDay)
  ) {
    return { status: 'invalid' };
  }
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
  if (today < departureDay) {
    return { status: 'upcoming', daysRemaining: departureDay - today };
  }
  if (returnDay !== null && today > returnDay) return { status: 'ended' };
  return {
    status: 'in-progress',
    currentDay: today - departureDay + 1,
    totalDays: returnDay === null ? null : returnDay - departureDay + 1,
  };
}

export function calculateActualExpenseSummary(expenses, plannedBudget) {
  const entries = Array.isArray(expenses) ? expenses : [];
  const categories = expenseCategories.map((category) => ({
    category,
    amount: entries.reduce((sum, expense) => {
      if (expense?.category !== category) return sum;
      const amount = Number(expense.amount);
      return Number.isFinite(amount) && amount > 0 ? sum + amount : sum;
    }, 0),
  }));
  const totalSpent = categories.reduce((sum, item) => sum + item.amount, 0);
  const budget = Math.max(0, Number(plannedBudget) || 0);
  return { categories, totalSpent, plannedBudget: budget, remaining: budget - totalSpent };
}

export function buildItinerary(places, trip) {
  const count = getTripDayCount(trip);
  const dates = Array.from({ length: count }, (_, index) => {
    if (!trip.date) return '';
    const date = new Date(`${trip.date}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + index);
    return date.toISOString().slice(0, 10);
  });
  const hasSavedOrder =
    Array.isArray(trip.itineraryOrder) &&
    trip.itineraryOrder.length === places.length &&
    places.every((place) => trip.itineraryOrder.includes(place.id));
  const itineraryPlaces = hasSavedOrder
    ? trip.itineraryOrder.map((id) => places.find((place) => place.id === id))
    : orderByDistance(places);
  const days = dates.map((date, index) => {
    const firstDay = index === 0;
    const lastDay = index === dates.length - 1;
    const start = toMinutes(firstDay ? trip.arrivalTime : '', 9 * 60);
    const end = toMinutes(lastDay ? trip.departureTime : '', 18 * 60);
    return {
      date,
      index: index + 1,
      startMinutes: start,
      endMinutes: end,
      capacityMinutes: Math.min(420, Math.max(0, end - start)),
      minutesUsed: 0,
      items: [],
    };
  });
  const unscheduled = [];
  let nextDay = 0;

  itineraryPlaces.forEach((place) => {
    const duration = durationMinutes(place);
    const estimatedDuration = Boolean(
      place.durationEstimate ||
        (!place.durationMinutes &&
          (!place.duration || place.source === 'sample' || place.source === 'nominatim')),
    );
    let scheduled = false;
    for (let index = nextDay; index < days.length; index += 1) {
      const day = days[index];
      const transferBuffer = day.items.length ? 30 : 0;
      const start = day.startMinutes + day.minutesUsed + transferBuffer;
      const fitsCapacity = day.minutesUsed + transferBuffer + duration <= day.capacityMinutes;
      if (!fitsCapacity) continue;
      const slot = findOpeningSlot(
        place,
        day.date,
        start,
        duration,
        day.startMinutes + day.capacityMinutes,
      );
      if (!slot) continue;
      day.minutesUsed += transferBuffer + (slot.start - start) + duration;
      day.items.push({
        ...place,
        startMinutes: slot.start,
        endMinutes: slot.start + duration,
        durationMinutes: duration,
        estimatedDuration,
        transferBufferMinutes: transferBuffer,
        openingStatus: slot.status,
      });
      nextDay = index;
      scheduled = true;
      break;
    }
    if (!scheduled) {
      unscheduled.push({
        place,
        reason: place.openingHours
          ? 'No available day fits the listed opening hours and planning duration.'
          : 'No available day has enough time for this planning duration.',
      });
    }
  });

  return { days, unscheduled };
}

export function calculateBudget(trip) {
  const expenses = expenseCategories.map((category) => ({
    category,
    amount:
      category === 'Activities'
        ? (trip.selectedPlaces || []).reduce(
            (sum, place) => sum + Math.max(0, Number(trip.placeExpenses?.[place.id]) || 0),
            0,
          )
        : Math.max(0, Number(trip.expenses?.[category]) || 0),
  }));
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);
  const budget = Math.max(0, Number(trip.budget) || 0);
  const travellers = Math.max(1, Number(trip.travellers) || 1);
  return {
    expenses,
    total,
    budget,
    remaining: budget - total,
    perTraveller: total / travellers,
  };
}
