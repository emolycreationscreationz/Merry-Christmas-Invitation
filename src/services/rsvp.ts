/**
 * RSVP submission layer.
 *
 * Components only talk to `submitRsvp()`. To connect a real database later,
 * either set `rsvp.method = 'api'` + `rsvp.apiEndpoint` in the config (JSON
 * POST, see `apiSubmitter`) or add your own submitter to `submitters` below
 * (Firebase, Supabase, Google Sheets Apps Script, Formspree …).
 */
import { invitation, type RsvpMethod } from '../config/invitation';

export type Attendance = 'accept' | 'decline';

export interface RsvpData {
  fullName: string;
  phone: string;
  attendance: Attendance;
  guests: number; // 0 when declining
  message: string;
}

export type RsvpResult =
  /** A backend confirmed it stored the reply. */
  | { status: 'recorded' }
  /** The message was prepared and handed to an app; the guest must still press Send. */
  | { status: 'handoff'; channel: 'whatsapp'; url: string; opened: boolean }
  | { status: 'error'; message: string };

export interface RsvpSubmitter {
  submit(data: RsvpData): Promise<RsvpResult>;
}

export function formatRsvpMessage(d: RsvpData): string {
  const { event } = invitation;
  const lines = [
    `*${event.title} — RSVP*`,
    '',
    `Name: ${d.fullName}`,
    `Phone: ${d.phone}`,
    `Attendance: ${d.attendance === 'accept' ? 'Joyfully Accept' : 'Regretfully Decline'}`,
  ];
  if (d.attendance === 'accept') lines.push(`Number of guests: ${d.guests}`);
  if (d.message.trim()) lines.push('', `Message: ${d.message.trim()}`);
  return lines.join('\n');
}

export function whatsappUrl(d: RsvpData): string {
  const number = invitation.rsvp.whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(formatRsvpMessage(d))}`;
}

const whatsappSubmitter: RsvpSubmitter = {
  // Must run synchronously inside the click handler so mobile browsers allow the new window.
  async submit(data) {
    const url = whatsappUrl(data);
    let opened = false;
    try {
      const win = window.open(url, '_blank');
      if (win) {
        win.opener = null;
        opened = true;
      }
    } catch {
      opened = false;
    }
    return { status: 'handoff', channel: 'whatsapp', url, opened };
  },
};

const apiSubmitter: RsvpSubmitter = {
  async submit(data) {
    const endpoint = invitation.rsvp.apiEndpoint;
    if (!endpoint) return { status: 'error', message: 'The RSVP service is not configured yet.' };
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, event: invitation.event.title, submittedAt: new Date().toISOString() }),
      });
      if (!res.ok) return { status: 'error', message: `The RSVP service replied with an error (${res.status}).` };
      return { status: 'recorded' };
    } catch {
      return { status: 'error', message: 'We could not reach the RSVP service. Please check your connection and try again.' };
    }
  },
};

const submitters: Record<RsvpMethod, RsvpSubmitter> = {
  whatsapp: whatsappSubmitter,
  api: apiSubmitter,
};

export function submitRsvp(data: RsvpData): Promise<RsvpResult> {
  return submitters[invitation.rsvp.method].submit(data);
}

export interface RsvpErrors {
  fullName?: string;
  phone?: string;
  attendance?: string;
  guests?: string;
}

export function validateRsvp(d: Partial<RsvpData> & { guestsRaw?: string }): RsvpErrors {
  const errors: RsvpErrors = {};
  const max = invitation.rsvp.maxGuests;
  if (!d.fullName || d.fullName.trim().length < 2) errors.fullName = 'Please enter your full name.';
  const digits = (d.phone ?? '').replace(/\D/g, '');
  if (!digits) errors.phone = 'Please enter your phone number.';
  else if (digits.length < 8 || digits.length > 15 || !/^\+?[\d\s()-]+$/.test((d.phone ?? '').trim()))
    errors.phone = 'Please enter a valid phone number (8–15 digits).';
  if (!d.attendance) errors.attendance = 'Please let us know if you can join us.';
  if (d.attendance === 'accept') {
    const raw = (d.guestsRaw ?? '').trim();
    const n = Number(raw);
    if (!raw) errors.guests = 'Please enter the number of guests.';
    else if (!Number.isInteger(n) || n < 1) errors.guests = 'The number of guests must be a whole number of at least 1.';
    else if (n > max) errors.guests = `We can welcome up to ${max} guests per invitation.`;
  }
  return errors;
}
