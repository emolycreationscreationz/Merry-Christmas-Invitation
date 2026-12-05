import { useEffect, useState } from 'react';
import { eventEnd, eventStart, timeUntil } from '../utils/date';

const UNITS = [
  ['days', 'Days'],
  ['hours', 'Hours'],
  ['minutes', 'Minutes'],
  ['seconds', 'Seconds'],
] as const;

/** Live countdown to the event start (venue time zone aware via exact instants). */
export default function EventCountdown() {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const left = timeUntil(eventStart, now);

  if (left.total <= 0) {
    const over = now > eventEnd.getTime();
    return (
      <p role="status" className="font-script text-[clamp(1.8rem,7vw,2.6rem)] leading-tight text-burgundy">
        {over ? 'Thank you for celebrating with us' : 'The celebration has begun — Merry Christmas!'}
      </p>
    );
  }

  return (
    <div role="timer" aria-label={`${left.days} days, ${left.hours} hours and ${left.minutes} minutes until the celebration`}>
      <p className="mb-4 font-serif text-[0.78rem] font-semibold uppercase tracking-[0.38em] text-burgundy/70">Counting down to the evening</p>
      <div className="flex items-start justify-center gap-[clamp(0.4rem,2.6vw,1.4rem)]" aria-hidden="true">
        {UNITS.map(([key, label], i) => (
          <div key={key} className="flex items-start gap-[clamp(0.4rem,2.6vw,1.4rem)]">
            <div className="flex w-[clamp(3.6rem,15vw,5.2rem)] flex-col items-center">
              <span className="font-display text-[clamp(1.7rem,7.4vw,2.7rem)] leading-none tabular-nums text-burgundy">{String(left[key]).padStart(2, '0')}</span>
              <span className="mt-2 font-serif text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[#7a5520]">{label}</span>
            </div>
            {i < UNITS.length - 1 && <span className="mt-[0.7em] block h-1.5 w-1.5 rotate-45 bg-gold" />}
          </div>
        ))}
      </div>
    </div>
  );
}
