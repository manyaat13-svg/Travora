import { useEffect, useState } from 'react';
import { getTripCountdown } from './tripPlanning.js';

function formatDate(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
  }).format(new Date(year, month - 1, day, 12));
}

export default function TripCountdown({ trip }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const countdown = getTripCountdown(trip, now);
  let headline;
  if (countdown.status === 'empty') {
    headline = 'Your next adventure is taking shape.';
  } else if (countdown.status === 'invalid') {
    headline = 'Check your trip dates.';
  } else if (countdown.status === 'upcoming') {
    headline =
      countdown.daysRemaining === 0
        ? 'Your trip starts today.'
        : `${countdown.daysRemaining} ${countdown.daysRemaining === 1 ? 'day' : 'days'} to go.`;
  } else if (countdown.status === 'in-progress') {
    headline = `You’re on your trip · Day ${countdown.currentDay}${
      countdown.totalDays === null ? '' : ` of ${countdown.totalDays}`
    }.`;
  } else {
    headline = 'Your trip has ended.';
  }

  return (
    <section className="trip-countdown-card" aria-live="polite" aria-label="Trip countdown">
      <span className="trip-countdown-icon" aria-hidden="true">
        ◷
      </span>
      <div className="trip-countdown-copy">
        <span className="eyebrow">YOUR TRIP COUNTDOWN</span>
        <h2>{headline}</h2>
        {countdown.status === 'empty' ? (
          <p>Add departure dates in your Trip Planner to start the countdown.</p>
        ) : countdown.status === 'invalid' ? (
          <p>Update the departure and return dates in your Trip Planner.</p>
        ) : (
          <>
            <p>{trip.destination || 'Destination not set'}</p>
            <small>Departure · {formatDate(trip.date)}</small>
          </>
        )}
      </div>
    </section>
  );
}
