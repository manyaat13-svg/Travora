import { useMemo, useState } from 'react';
import { calculateActualExpenseSummary, expenseCategories } from './tripPlanning.js';
import { loadTripJournal, saveTripJournal } from './tripStorage.js';

const photoTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maximumPhotoBytes = 10 * 1024 * 1024;
const maximumPhotoDataLength = 900_000;

function localDateString() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function makeEntryId(prefix) {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`}`;
}

async function compressPhoto(file) {
  if (!photoTypes.includes(file.type)) {
    throw new Error('Choose a JPEG, PNG or WebP photo.');
  }
  if (file.size > maximumPhotoBytes) {
    throw new Error('Choose a photo smaller than 10 MB.');
  }

  const source = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error('That photo could not be opened. Try another image.'));
      image.src = source;
    });
    if (!image.naturalWidth || !image.naturalHeight) {
      throw new Error('That photo could not be opened. Try another image.');
    }
    const scale = Math.min(1, 1400 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Photo editing is unavailable in this browser.');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.78, 0.65, 0.52]) {
      const photoDataUrl = canvas.toDataURL('image/jpeg', quality);
      if (photoDataUrl.length <= maximumPhotoDataLength) {
        return { photoDataUrl, photoName: file.name };
      }
    }
    throw new Error('This photo is still too large after compression. Choose a smaller image.');
  } finally {
    URL.revokeObjectURL(source);
  }
}

function MemoryPhoto({ memory }) {
  const [unavailable, setUnavailable] = useState(!memory.photoDataUrl);
  return unavailable ? (
    <div className="memory-photo-placeholder" aria-label="No photo available">
      <span aria-hidden="true">✦</span>
      <small>No photo attached</small>
    </div>
  ) : (
    <img
      className="memory-photo"
      src={memory.photoDataUrl}
      alt={memory.photoName || 'Trip memory'}
      loading="lazy"
      onError={() => setUnavailable(true)}
    />
  );
}

function emptyExpenseForm() {
  return { description: '', amount: '', date: localDateString(), category: 'Food' };
}

function emptyMemoryForm() {
  return { note: '', date: localDateString() };
}

export default function TripJournal({ tripId, plannedBudget, money }) {
  const [journal, setJournal] = useState(() => loadTripJournal(tripId));
  const [expenseForm, setExpenseForm] = useState(emptyExpenseForm);
  const [editingExpenseId, setEditingExpenseId] = useState('');
  const [memoryForm, setMemoryForm] = useState(emptyMemoryForm);
  const [editingMemoryId, setEditingMemoryId] = useState('');
  const [memoryPhoto, setMemoryPhoto] = useState(null);
  const [removeMemoryPhoto, setRemoveMemoryPhoto] = useState(false);
  const [isSavingMemory, setIsSavingMemory] = useState(false);
  const [photoInputVersion, setPhotoInputVersion] = useState(0);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState(journal.error || '');
  const actualMoney = (amount) => money(amount, 2);

  const summary = useMemo(
    () => calculateActualExpenseSummary(journal.expenses, plannedBudget),
    [journal.expenses, plannedBudget],
  );
  const orderedMemories = useMemo(
    () =>
      [...journal.memories].sort(
        (first, second) =>
          first.date.localeCompare(second.date) ||
          String(first.createdAt || '').localeCompare(String(second.createdAt || '')),
      ),
    [journal.memories],
  );

  const persistJournal = (next, message) => {
    const result = saveTripJournal(tripId, next);
    if (!result.ok) {
      setError(result.error);
      setNotice('');
      return false;
    }
    setJournal(next);
    setError('');
    setNotice(message);
    return true;
  };

  const resetExpenseForm = () => {
    setExpenseForm(emptyExpenseForm());
    setEditingExpenseId('');
  };

  const submitExpense = (event) => {
    event.preventDefault();
    setError('');
    const amount = Number(expenseForm.amount);
    const description = expenseForm.description.trim();
    if (!description || !Number.isFinite(amount) || amount <= 0 || !expenseForm.date) {
      setError('Enter an expense description, a positive amount and a date.');
      return;
    }
    if (!expenseCategories.includes(expenseForm.category)) {
      setError('Choose a valid expense category.');
      return;
    }
    const entry = {
      id: editingExpenseId || makeEntryId('expense'),
      description,
      amount,
      date: expenseForm.date,
      category: expenseForm.category,
    };
    const expenses = editingExpenseId
      ? journal.expenses.map((item) => (item.id === editingExpenseId ? entry : item))
      : [...journal.expenses, entry];
    if (
      persistJournal(
        { ...journal, expenses },
        editingExpenseId ? 'Expense updated.' : 'Expense added.',
      )
    ) {
      resetExpenseForm();
    }
  };

  const editExpense = (expense) => {
    setEditingExpenseId(expense.id);
    setExpenseForm({
      description: expense.description,
      amount: String(expense.amount),
      date: expense.date,
      category: expense.category,
    });
    setNotice('');
    setError('');
  };

  const deleteExpense = (id) => {
    const expenses = journal.expenses.filter((item) => item.id !== id);
    if (persistJournal({ ...journal, expenses }, 'Expense deleted.') && editingExpenseId === id) {
      resetExpenseForm();
    }
  };

  const selectMemoryPhoto = (event) => {
    const file = event.target.files?.[0] || null;
    setError('');
    setNotice('');
    if (file && !photoTypes.includes(file.type)) {
      setError('Choose a JPEG, PNG or WebP photo.');
      event.target.value = '';
      setMemoryPhoto(null);
      return;
    }
    if (file && file.size > maximumPhotoBytes) {
      setError('Choose a photo smaller than 10 MB.');
      event.target.value = '';
      setMemoryPhoto(null);
      return;
    }
    setMemoryPhoto(file);
  };

  const resetMemoryForm = () => {
    setMemoryForm(emptyMemoryForm());
    setEditingMemoryId('');
    setMemoryPhoto(null);
    setRemoveMemoryPhoto(false);
    setPhotoInputVersion((version) => version + 1);
  };

  const submitMemory = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    const note = memoryForm.note.trim();
    if (!note || !memoryForm.date) {
      setError('Add a memory and choose its date.');
      return;
    }
    setIsSavingMemory(true);
    try {
      const existing = journal.memories.find((item) => item.id === editingMemoryId);
      const photo = memoryPhoto ? await compressPhoto(memoryPhoto) : null;
      const memory = {
        id: editingMemoryId || makeEntryId('memory'),
        note,
        date: memoryForm.date,
        createdAt: existing?.createdAt || new Date().toISOString(),
        photoDataUrl:
          photo?.photoDataUrl || (removeMemoryPhoto ? '' : existing?.photoDataUrl || ''),
        photoName: photo?.photoName || (removeMemoryPhoto ? '' : existing?.photoName || ''),
      };
      const memories = editingMemoryId
        ? journal.memories.map((item) => (item.id === editingMemoryId ? memory : item))
        : [...journal.memories, memory];
      if (
        persistJournal(
          { ...journal, memories },
          editingMemoryId ? 'Memory updated.' : 'Memory saved.',
        )
      ) {
        resetMemoryForm();
      }
    } catch (photoError) {
      setError(photoError.message || 'The photo could not be saved.');
    } finally {
      setIsSavingMemory(false);
    }
  };

  const editMemory = (memory) => {
    setEditingMemoryId(memory.id);
    setMemoryForm({ note: memory.note, date: memory.date });
    setMemoryPhoto(null);
    setRemoveMemoryPhoto(false);
    setNotice('');
    setError('');
  };

  const deleteMemory = (id) => {
    const memories = journal.memories.filter((item) => item.id !== id);
    if (persistJournal({ ...journal, memories }, 'Memory deleted.') && editingMemoryId === id) {
      resetMemoryForm();
    }
  };

  return (
    <section className="trip-journal" aria-label="Trip expenses and memories">
      <div className="trip-journal-heading">
        <div>
          <span className="eyebrow">YOUR JOURNEY, YOUR RECORD</span>
          <h2>
            Expenses & <i>memories.</i>
          </h2>
          <p>Saved on this device for this trip only. Nothing is synced to a server.</p>
        </div>
      </div>
      {error && (
        <p className="trip-journal-message is-error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="trip-journal-message" role="status">
          {notice}
        </p>
      )}

      <section className="expense-tracker" aria-labelledby="expense-tracker-title">
        <div className="trip-journal-subheading">
          <span className="eyebrow">ACTUAL SPENDING</span>
          <h3 id="expense-tracker-title">
            Keep an eye on <i>the little things.</i>
          </h3>
          <p>
            Recorded expenses are actual amounts you enter; planned estimates remain separate in
            your Trip Planner.
          </p>
        </div>
        <div className="expense-summary">
          <article>
            <span>Total spent</span>
            <b>{actualMoney(summary.totalSpent)}</b>
          </article>
          <article>
            <span>Planned budget</span>
            <b>{money(summary.plannedBudget)}</b>
          </article>
          <article className={summary.remaining < 0 ? 'is-over-budget' : ''}>
            <span>{summary.remaining < 0 ? 'Over budget' : 'Remaining'}</span>
            <b>{actualMoney(Math.abs(summary.remaining))}</b>
          </article>
        </div>
        <p className="trip-journal-note">
          Actual spending is not added to your estimate categories. Remaining is planned budget
          minus recorded spending.
        </p>
        <div className="expense-breakdown" aria-label="Actual expenses by category">
          {summary.categories.map(({ category, amount }) => (
            <div className="expense-category-row" key={category}>
              <span>{category}</span>
              <div className="expense-category-track" aria-hidden="true">
                <i
                  style={{
                    width: `${summary.totalSpent ? (amount / summary.totalSpent) * 100 : 0}%`,
                  }}
                />
              </div>
              <b>{actualMoney(amount)}</b>
            </div>
          ))}
        </div>
        <form className="journal-form expense-entry-form" onSubmit={submitExpense}>
          <h4>{editingExpenseId ? 'Edit expense' : 'Add an expense'}</h4>
          <label>
            Description
            <input
              value={expenseForm.description}
              onChange={(event) =>
                setExpenseForm({ ...expenseForm, description: event.target.value })
              }
              maxLength="120"
              required
              placeholder="e.g. Lunch near the old town"
            />
          </label>
          <label>
            Amount ({money(0).replace(/[\d\s.,]/g, '')})
            <input
              type="number"
              min="0.01"
              max="1000000000"
              step="0.01"
              value={expenseForm.amount}
              onChange={(event) => setExpenseForm({ ...expenseForm, amount: event.target.value })}
              required
            />
          </label>
          <label>
            Date
            <input
              type="date"
              value={expenseForm.date}
              onChange={(event) => setExpenseForm({ ...expenseForm, date: event.target.value })}
              required
            />
          </label>
          <label>
            Category
            <select
              value={expenseForm.category}
              onChange={(event) => setExpenseForm({ ...expenseForm, category: event.target.value })}
            >
              {expenseCategories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <div className="journal-form-actions">
            <button type="submit" className="button blue">
              {editingExpenseId ? 'Save expense' : 'Add expense'}
            </button>
            {editingExpenseId && (
              <button type="button" className="button white" onClick={resetExpenseForm}>
                Cancel edit
              </button>
            )}
          </div>
        </form>
        {journal.expenses.length ? (
          <div className="expense-entry-list">
            {[...journal.expenses]
              .sort((first, second) => second.date.localeCompare(first.date))
              .map((expense) => (
                <article className="expense-entry" key={expense.id}>
                  <div>
                    <span className="eyebrow">
                      {expense.category} · {expense.date}
                    </span>
                    <h4>{expense.description}</h4>
                  </div>
                  <b>{actualMoney(expense.amount)}</b>
                  <div className="journal-entry-actions">
                    <button
                      type="button"
                      className="button white small"
                      onClick={() => editExpense(expense)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="button white small"
                      onClick={() => deleteExpense(expense.id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
          </div>
        ) : (
          <p className="journal-empty">No expenses recorded for this trip yet.</p>
        )}
      </section>

      <section className="trip-memories" aria-labelledby="trip-memories-title">
        <div className="trip-journal-subheading">
          <span className="eyebrow">LITTLE MOMENTS TO KEEP</span>
          <h3 id="trip-memories-title">
            Trip <i>memories.</i>
          </h3>
          <p>
            Add a note and optional photo. Photos are resized and stored on this device with this
            trip.
          </p>
        </div>
        <form className="journal-form memory-entry-form" onSubmit={submitMemory}>
          <h4>{editingMemoryId ? 'Edit memory' : 'Save a moment'}</h4>
          <label className="memory-note-field">
            Note or memorable moment
            <textarea
              value={memoryForm.note}
              onChange={(event) => setMemoryForm({ ...memoryForm, note: event.target.value })}
              maxLength="2000"
              rows="3"
              required
              placeholder="A detail, a feeling, or something you want to remember…"
            />
          </label>
          <label>
            Date
            <input
              type="date"
              value={memoryForm.date}
              onChange={(event) => setMemoryForm({ ...memoryForm, date: event.target.value })}
              required
            />
          </label>
          <label>
            Photo (optional · JPEG, PNG or WebP)
            <input
              key={photoInputVersion}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={selectMemoryPhoto}
            />
          </label>
          {memoryPhoto && <p className="trip-journal-note">Selected: {memoryPhoto.name}</p>}
          {editingMemoryId &&
            journal.memories.find((item) => item.id === editingMemoryId)?.photoDataUrl && (
              <label className="remove-memory-photo">
                <input
                  type="checkbox"
                  checked={removeMemoryPhoto}
                  onChange={(event) => setRemoveMemoryPhoto(event.target.checked)}
                />
                Remove the current photo
              </label>
            )}
          <div className="journal-form-actions">
            <button type="submit" className="button blue" disabled={isSavingMemory}>
              {isSavingMemory ? 'Saving…' : editingMemoryId ? 'Save memory' : 'Add memory'}
            </button>
            {editingMemoryId && (
              <button type="button" className="button white" onClick={resetMemoryForm}>
                Cancel edit
              </button>
            )}
          </div>
        </form>
        {orderedMemories.length ? (
          <div className="memory-timeline">
            {orderedMemories.map((memory) => (
              <article className="memory-card" key={memory.id}>
                <MemoryPhoto memory={memory} />
                <div className="memory-card-copy">
                  <time className="eyebrow" dateTime={memory.date}>
                    {memory.date}
                  </time>
                  <p>{memory.note}</p>
                  <div className="journal-entry-actions">
                    <button
                      type="button"
                      className="button white small"
                      onClick={() => editMemory(memory)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="button white small"
                      onClick={() => deleteMemory(memory.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="journal-empty">Your memory timeline is ready when you are.</p>
        )}
      </section>
    </section>
  );
}
