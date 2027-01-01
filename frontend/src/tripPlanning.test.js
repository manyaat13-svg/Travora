import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildItinerary,
  calculateActualExpenseSummary,
  calculateBudget,
  getTripCountdown,
  getTripDayCount,
} from './tripPlanning.js';

test('buildItinerary keeps visits inside trip days and does not overlap activities', () => {
  const trip = {
    date: '2027-01-01',
    returnDate: '2027-01-02',
    arrivalTime: '10:00',
    departureTime: '16:00',
  };
  const places = [
    { id: 'one', name: 'One', durationMinutes: 120 },
    { id: 'two', name: 'Two', durationMinutes: 90 },
    { id: 'three', name: 'Three', durationMinutes: 120 },
  ];

  const itinerary = buildItinerary(places, trip);

  assert.equal(itinerary.days.length, 2);
  assert.equal(itinerary.unscheduled.length, 0);
  for (const day of itinerary.days) {
    for (let index = 1; index < day.items.length; index += 1) {
      assert.ok(day.items[index].startMinutes >= day.items[index - 1].endMinutes);
    }
    assert.ok(day.minutesUsed <= day.capacityMinutes);
  }
});

test('buildItinerary identifies a provisional duration when place data has no duration', () => {
  const itinerary = buildItinerary(
    [{ id: 'unknown', name: 'Unknown place', source: 'nominatim' }],
    { date: '2027-01-01', returnDate: '2027-01-01', arrivalTime: '09:00', departureTime: '18:00' },
  );

  assert.equal(itinerary.days[0].items[0].durationMinutes, 90);
  assert.equal(itinerary.days[0].items[0].estimatedDuration, true);
  assert.equal(itinerary.days[0].items[0].openingStatus, 'Opening hours unavailable');
});

test('buildItinerary moves a visit into a listed opening-hours window', () => {
  const itinerary = buildItinerary(
    [{ id: 'museum', name: 'Museum', durationMinutes: 90, openingHours: 'Fr 11:00-17:00' }],
    { date: '2027-01-01', returnDate: '2027-01-01', arrivalTime: '09:00', departureTime: '18:00' },
  );

  assert.equal(itinerary.days[0].items[0].startMinutes, 11 * 60);
  assert.equal(itinerary.days[0].items[0].openingStatus, 'Fits listed opening hours');
});

test('trip day count is inclusive and selected-place estimates update activity totals', () => {
  assert.equal(getTripDayCount({ date: '2027-01-01', returnDate: '2027-01-03' }), 3);
  const trip = {
    budget: '1000',
    travellers: 2,
    expenses: { Food: '120', Transport: '80' },
    selectedPlaces: [{ id: 'one' }, { id: 'two' }],
    placeExpenses: { one: '40', two: '60' },
  };
  const fullBudget = calculateBudget(trip);
  const afterRemovingPlace = calculateBudget({
    ...trip,
    selectedPlaces: trip.selectedPlaces.slice(0, 1),
  });

  assert.equal(fullBudget.total, 300);
  assert.equal(fullBudget.remaining, 700);
  assert.equal(fullBudget.perTraveller, 150);
  assert.equal(fullBudget.expenses.find((item) => item.category === 'Activities').amount, 100);
  assert.equal(afterRemovingPlace.total, 240);
  assert.equal(afterRemovingPlace.remaining, 760);
});

test('trip countdown distinguishes upcoming, active, ended and invalid trips', () => {
  const now = new Date(2027, 0, 2, 12);

  assert.deepEqual(getTripCountdown({ date: '2027-01-04', returnDate: '2027-01-06' }, now), {
    status: 'upcoming',
    daysRemaining: 2,
  });
  assert.deepEqual(getTripCountdown({ date: '2027-01-02', returnDate: '2027-01-06' }, now), {
    status: 'in-progress',
    currentDay: 1,
    totalDays: 5,
  });
  assert.deepEqual(getTripCountdown({ date: '2027-01-01', returnDate: '2027-01-01' }, now), {
    status: 'ended',
  });
  assert.deepEqual(getTripCountdown({ date: '2027-02-30' }, now), { status: 'invalid' });
  assert.deepEqual(getTripCountdown({}, now), { status: 'empty' });
});

test('actual expense summary totals recorded categories separately from estimates', () => {
  const summary = calculateActualExpenseSummary(
    [
      { category: 'Food', amount: '24.50' },
      { category: 'Food', amount: 10 },
      { category: 'Transport', amount: 18 },
      { category: 'Unknown', amount: 900 },
      { category: 'Other', amount: -2 },
    ],
    100,
  );

  assert.equal(summary.totalSpent, 52.5);
  assert.equal(summary.plannedBudget, 100);
  assert.equal(summary.remaining, 47.5);
  assert.equal(summary.categories.find((item) => item.category === 'Food').amount, 34.5);
  assert.equal(summary.categories.find((item) => item.category === 'Transport').amount, 18);
});
