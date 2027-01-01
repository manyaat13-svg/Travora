import { expenseCategories } from './tripPlanning.js';

const snapshotsKey = 'travora-trip-snapshots';
const journalKey = (tripId) => `travora-trip-journal:${tripId}`;
const emptyJournal = () => ({ expenses: [], memories: [] });
const getStorage = (storage) => {
  try {
    return storage || globalThis.localStorage;
  } catch {
    return null;
  }
};
const validDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
  const timestamp = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
};
const createId = (prefix) =>
  `${prefix}-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`}`;

export function createTripId() {
  return createId('trip');
}

export function loadTripJournal(tripId, storage) {
  const target = getStorage(storage);
  if (!tripId || !target) {
    return { ...emptyJournal(), error: 'Trip entries are unavailable in this browser.' };
  }
  try {
    const stored = JSON.parse(target.getItem(journalKey(tripId)) || 'null');
    if (!stored || typeof stored !== 'object') return emptyJournal();
    return {
      expenses: Array.isArray(stored.expenses)
        ? stored.expenses.filter(
            (item) =>
              item &&
              typeof item.id === 'string' &&
              typeof item.description === 'string' &&
              validDate(item.date) &&
              expenseCategories.includes(item.category) &&
              Number.isFinite(Number(item.amount)) &&
              Number(item.amount) > 0,
          )
        : [],
      memories: Array.isArray(stored.memories)
        ? stored.memories
            .filter(
              (item) =>
                item &&
                typeof item.id === 'string' &&
                typeof item.note === 'string' &&
                item.note.trim() &&
                validDate(item.date),
            )
            .map((item) => ({
              ...item,
              photoDataUrl:
                typeof item.photoDataUrl === 'string' &&
                /^data:image\/jpeg;base64,/.test(item.photoDataUrl)
                  ? item.photoDataUrl
                  : '',
            }))
        : [],
    };
  } catch {
    return {
      ...emptyJournal(),
      error: 'Saved trip entries could not be read from browser storage.',
    };
  }
}

export function saveTripJournal(tripId, journal, storage) {
  const target = getStorage(storage);
  if (!tripId || !target) {
    return { ok: false, error: 'Trip data cannot be saved in this browser.' };
  }
  try {
    target.setItem(
      journalKey(tripId),
      JSON.stringify({
        expenses: Array.isArray(journal.expenses) ? journal.expenses : [],
        memories: Array.isArray(journal.memories) ? journal.memories : [],
      }),
    );
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'Could not save this entry. Browser storage may be full; remove a large photo and try again.',
    };
  }
}

export function readTripSnapshots(storage) {
  const target = getStorage(storage);
  if (!target) {
    return { snapshots: [], error: 'Saved trips are unavailable in this browser.' };
  }
  try {
    const snapshots = JSON.parse(target.getItem(snapshotsKey) || '[]');
    if (!Array.isArray(snapshots)) {
      return { snapshots: [], error: 'Saved trips could not be read from browser storage.' };
    }
    const seen = new Set();
    return {
      snapshots: snapshots.filter((snapshot) => {
        const id = snapshot?.tripId;
        if (typeof id !== 'string' || !id || snapshot.planner?.tripId !== id || seen.has(id)) {
          return false;
        }
        seen.add(id);
        return true;
      }),
      error: '',
    };
  } catch {
    return { snapshots: [], error: 'Saved trips could not be read from browser storage.' };
  }
}

export function loadTripSnapshots(storage) {
  return readTripSnapshots(storage).snapshots;
}

export function saveTripSnapshot(planner, storage) {
  const target = getStorage(storage);
  if (!planner?.tripId || !target) {
    return { ok: false, error: 'This trip cannot be saved in the browser.' };
  }
  const loaded = readTripSnapshots(target);
  if (loaded.error) return { ok: false, error: loaded.error };
  const snapshot = {
    tripId: planner.tripId,
    planner,
    updatedAt: new Date().toISOString(),
  };
  const next = [snapshot, ...loaded.snapshots.filter((item) => item.tripId !== planner.tripId)];
  try {
    target.setItem(snapshotsKey, JSON.stringify(next));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'Could not save this trip on this device. Check available browser storage and try again.',
    };
  }
}
