import { invitation } from '../config/invitation';
import { eventEnd, eventStart } from './date';

const { event, venue } = invitation;

/** 20261225T110000Z */
function toUtcStamp(d: Date) {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function description() {
  return `${event.subtitle}\n${event.hostedByLabel} ${event.hostName}\n\n${event.invitationNote.replace(/\n/g, ' ')}\n\nDirections: ${venue.googleMapsUrl}`;
}

export function googleCalendarUrl(): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${toUtcStamp(eventStart)}/${toUtcStamp(eventEnd)}`,
    details: description(),
    location: `${venue.name}, ${venue.address}`,
    ctz: event.timezone,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** RFC 5545 text escaping */
function esc(text: string) {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Folds content lines longer than 75 octets (RFC 5545 §3.1). */
function fold(line: string) {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    out.push(rest.slice(0, 74));
    rest = ` ${rest.slice(74)}`;
  }
  out.push(rest);
  return out.join('\r\n');
}

export function buildIcs(now = new Date()): string {
  const uid = `${toUtcStamp(eventStart)}-${event.title.replace(/\W+/g, '-').toLowerCase()}@royal-christmas-invitation`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Royal Christmas Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${toUtcStamp(now)}`,
    `DTSTART:${toUtcStamp(eventStart)}`,
    `DTEND:${toUtcStamp(eventEnd)}`,
    `SUMMARY:${esc(event.title)}`,
    `DESCRIPTION:${esc(description())}`,
    `LOCATION:${esc(`${venue.name}, ${venue.address}`)}`,
    `URL:${esc(venue.googleMapsUrl)}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc(`${event.title} is tomorrow`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}

export function downloadIcs() {
  const blob = new Blob([buildIcs()], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${event.title.replace(/\W+/g, '-').toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
