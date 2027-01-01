import assert from 'node:assert/strict';
import test from 'node:test';
import {
  loadTripJournal,
  readTripSnapshots,
  saveTripJournal,
  saveTripSnapshot,
} from './tripStorage.js';

class MemoryStorage {
  values = new Map();

  getItem(key) {
    return this.values.get(key) ?? null;
  }

  setItem(key, value) {
    this.values.set(key, String(value));
  }
}

test('trip journals persist independently by trip and reject invalid calendar dates', () => {
  const storage = new MemoryStorage();
  const tripOne = {
    expenses: [
      { id: 'expense-1', description: 'Lunch', amount: 20, date: '2027-02-28', category: 'Food' },
    ],
    memories: [{ id: 'memory-1', note: 'A great day', date: '2027-03-01' }],
  };
  const tripTwo = { expenses: [], memories: [] };

  assert.equal(saveTripJournal('trip-one', tripOne, storage).ok, true);
  assert.equal(saveTripJournal('trip-two', tripTwo, storage).ok, true);
  assert.equal(loadTripJournal('trip-one', storage).expenses.length, 1);
  assert.equal(loadTripJournal('trip-two', storage).expenses.length, 0);

  storage.setItem(
    'travora-trip-journal:trip-one',
    JSON.stringify({
      expenses: [
        { id: 'bad-date', description: 'Invalid', amount: 5, date: '2027-02-30', category: 'Food' },
      ],
      memories: [],
    }),
  );
  assert.equal(loadTripJournal('trip-one', storage).expenses.length, 0);
});

test('trip snapshots update by id and report unreadable storage instead of overwriting it', () => {
  const storage = new MemoryStorage();
  const firstTrip = { tripId: 'trip-one', destination: 'Kyoto' };
  const updatedTrip = { tripId: 'trip-one', destination: 'Osaka' };
  const secondTrip = { tripId: 'trip-two', destination: 'Lisbon' };

  assert.equal(saveTripSnapshot(firstTrip, storage).ok, true);
  assert.equal(saveTripSnapshot(updatedTrip, storage).ok, true);
  assert.equal(saveTripSnapshot(secondTrip, storage).ok, true);
  assert.deepEqual(
    readTripSnapshots(storage).snapshots.map(({ tripId, planner }) => [
      tripId,
      planner.destination,
    ]),
    [
      ['trip-two', 'Lisbon'],
      ['trip-one', 'Osaka'],
    ],
  );

  storage.setItem('travora-trip-snapshots', '{');
  const result = saveTripSnapshot({ tripId: 'trip-three' }, storage);
  assert.equal(result.ok, false);
  assert.match(result.error, /could not be read/i);
  assert.equal(storage.getItem('travora-trip-snapshots'), '{');
});
