import { invitation } from '../config/invitation';

const { event } = invitation;

/** Builds an exact instant from a local venue time + the venue UTC offset. */
export function venueInstant(local: string, offset = event.utcOffset): Date {
  const withSeconds = local.length === 16 ? `${local}:00` : local;
  return new Date(`${withSeconds}${offset}`);
}

export const eventStart = venueInstant(event.startLocal);
export const eventEnd = venueInstant(event.endLocal);

/** RSVP closes at the very end of the deadline day, venue time. */
export const rsvpDeadline = venueInstant(`${invitation.rsvp.deadline}T23:59:59`);

function fmt(date: Date, opts: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: event.timezone, ...opts }).format(date);
}

export const eventDateParts = {
  weekday: fmt(eventStart, { weekday: 'long' }),
  day: fmt(eventStart, { day: '2-digit' }),
  month: fmt(eventStart, { month: 'long' }),
  year: fmt(eventStart, { year: 'numeric' }),
};

export const deadlineLabel = fmt(rsvpDeadline, { day: 'numeric', month: 'long', year: 'numeric' });

export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
}

export function timeUntil(target: Date, now = Date.now()): TimeLeft {
  const total = Math.max(0, target.getTime() - now);
  return {
    total,
    days: Math.floor(total / 86_400_000),
    hours: Math.floor((total / 3_600_000) % 24),
    minutes: Math.floor((total / 60_000) % 60),
    seconds: Math.floor((total / 1000) % 60),
  };
}
