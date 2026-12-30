import { useEffect, useState } from 'react';

const storageKey = 'travora-trip-companion';

function getStoredMessages() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

export default function TripCompanion({
  planner,
  itinerary,
  budget,
  availablePlaces,
  onAddPlace,
  money,
}) {
  const [messages, setMessages] = useState(getStoredMessages);
  const [question, setQuestion] = useState('');

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(messages));
  }, [messages]);

  const answerQuestion = (event) => {
    event.preventDefault();
    const prompt = question.trim();
    if (!prompt) return;
    const normalized = prompt.toLowerCase();
    const selected = planner.selectedPlaces || [];
    const alternatives = availablePlaces.filter(
      (place) => !selected.some((item) => item.id === place.id),
    );
    let response;
    let recommendations = [];

    if (/budget|expense|spend|cost|money/.test(normalized)) {
      response = `Your current estimate is ${money(budget.total)} of ${money(budget.budget)}, with ${money(budget.remaining)} ${budget.remaining >= 0 ? 'remaining' : 'over budget'}. These are only the amounts you entered; unfilled categories are not priced.`;
    } else if (/rain|weather|open now|opening hours|hours|ticket|availability|event/.test(normalized)) {
      response =
        'I do not have verified live weather, opening hours, event listings, ticket availability or prices. Check the venue or organiser directly before relying on them.';
    } else if (/alternative|another place|nearby|recommend|suggest/.test(normalized)) {
      recommendations = alternatives.slice(0, 3);
      response = recommendations.length
        ? `Here are places already available in your discovery list for ${planner.destination || 'this trip'}. Their listing details may be incomplete, so verify them before you go.`
        : 'There are no unselected places in the current discovery results. Search a destination first to find alternatives.';
    } else if (/itinerary|schedule|day|plan/.test(normalized)) {
      const scheduledCount = itinerary.days.reduce((total, day) => total + day.items.length, 0);
      response = scheduledCount
        ? `Your saved plan has ${itinerary.days.length} day${itinerary.days.length === 1 ? '' : 's'} and ${scheduledCount} scheduled visit${scheduledCount === 1 ? '' : 's'}. Visits with unknown durations use a clearly labelled 90-minute planning slot.`
        : 'Your itinerary is empty. Add places from discovery and set your travel dates to shape the day plan.';
    } else {
      const place = [...selected, ...availablePlaces].find((item) =>
        normalized.includes(item.name.toLowerCase()),
      );
      if (place) {
        response = `${place.name}: ${place.address || place.city || 'No address is available in your saved data.'} ${place.description || 'No description is available in your saved data.'} ${place.openingHours ? `Listed hours: ${place.openingHours}; verify them with the venue.` : 'Opening hours are not available.'}`;
      } else {
        response = `I can use your saved trip to answer about ${planner.destination || 'your destination'}, selected places, the current itinerary and entered budget estimates. I could not verify an answer from the information saved on this device.`;
      }
    }

    setMessages((current) => [
      ...current,
      { id: `message-${Date.now()}`, question: prompt, response, recommendations: recommendations.map(({ id }) => id) },
    ]);
    setQuestion('');
  };

  const clearConversation = () => setMessages([]);

  return (
    <section className="companion-panel" aria-labelledby="companion-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">YOUR TRIP, IN CONTEXT</span>
          <h2 id="companion-title">Ask your <i>travel companion.</i></h2>
          <p className="page-lead">
            Offline, trip-aware answers from your saved plan. No paid AI service or live facts are used.
          </p>
        </div>
        {messages.length > 0 && (
          <button type="button" className="button white small" onClick={clearConversation}>
            Clear chat
          </button>
        )}
      </div>
      <div className="companion-messages" aria-live="polite">
        {messages.length === 0 && (
          <p className="trip-data-note">
            Try “What is in my itinerary?”, “How much budget remains?” or “Show me alternatives”.
          </p>
        )}
        {messages.map((message) => (
          <article className="companion-message" key={message.id}>
            <b>You asked</b>
            <p>{message.question}</p>
            <b>TRAVORA companion</b>
            <p>{message.response}</p>
            {message.recommendations.map((id) => {
              const place = availablePlaces.find((item) => item.id === id);
              return place ? (
                <button
                  type="button"
                  className="button white small"
                  key={id}
                  onClick={() => onAddPlace(place)}
                >
                  Add {place.name} to My Trip
                </button>
              ) : null;
            })}
          </article>
        ))}
      </div>
      <form className="companion-form" onSubmit={answerQuestion}>
        <label>
          Ask about your trip
          <input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask about your itinerary, places or budget"
          />
        </label>
        <button type="submit" className="button blue" disabled={!question.trim()}>
          Ask ↗
        </button>
      </form>
    </section>
  );
}
