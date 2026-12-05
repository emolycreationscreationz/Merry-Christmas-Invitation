/**
 * ─────────────────────────────────────────────────────────────────────────
 *  A ROYAL CHRISTMAS — CENTRAL INVITATION CONFIGURATION
 * ─────────────────────────────────────────────────────────────────────────
 *  Every piece of customer-specific content lives in this one file.
 *  Change the values below to re-brand the invitation for a new client;
 *  no component needs to be touched.
 *
 *  ⚠  Values marked TEMPORARY are placeholders and MUST be replaced
 *     before the invitation is sent to real guests.
 * ─────────────────────────────────────────────────────────────────────────
 */

export type RsvpMethod = 'whatsapp' | 'api';

export interface InvitationConfig {
  event: {
    /** Main title, e.g. "A Royal Christmas" */
    title: string;
    subtitle: string;
    /** Line above the title on the invitation card */
    invitationLead: string;
    hostedByLabel: string;
    hostName: string;
    /**
     * Event start, written as the LOCAL time at the venue (no offset).
     * Combined with `timezone` + `utcOffset` to build exact instants.
     */
    startLocal: string; // 'YYYY-MM-DDTHH:mm'
    /** Event end, local venue time — used for calendar files. */
    endLocal: string;
    /** IANA timezone of the venue (used for calendar + display). */
    timezone: string;
    /** UTC offset of the venue at the event date, e.g. '+08:00'. */
    utcOffset: string;
    /** Free text shown beneath the time, e.g. "7:00 PM Onwards" */
    timeLabel: string;
    invitationNote: string;
  };
  venue: {
    name: string;
    address: string;
    /** Opened by the "Get Directions" button. */
    googleMapsUrl: string;
  };
  rsvp: {
    /** Last day to reply, local venue date (inclusive). */
    deadline: string; // 'YYYY-MM-DD'
    /**
     * 'whatsapp' — opens WhatsApp with a pre-written message to the host.
     * 'api'      — POSTs JSON to `apiEndpoint` (see src/services/rsvp.ts).
     */
    method: RsvpMethod;
    /**
     * Host WhatsApp number in international format, digits only
     * (country code first, no "+", spaces or leading zero).
     * TEMPORARY placeholder — replace with the host's real number.
     */
    whatsappNumber: string;
    /** Set to false once a real number is configured. */
    whatsappNumberIsPlaceholder: boolean;
    /** Used only when method === 'api'. */
    apiEndpoint: string;
    maxGuests: number;
    heading: string;
    message: string;
  };
  dressCode: {
    heading: string;
    name: string;
    description: string;
    swatches: { name: string; hex: string; material: string }[];
  };
  wishes: {
    welcomeHeading: string;
    welcomeText: string;
    greetingsHeading: string;
    greetings: string[];
    finaleHeading: string;
    finaleText: string;
    finaleSignOff: string;
    finaleGreeting: string;
    finaleSignature: string;
  };
  envelope: {
    headline: string;
    hint: string;
  };
  palette: {
    royalBurgundy: string;
    deepBurgundy: string;
    antiqueGold: string;
    richGold: string;
    champagne: string;
    warmIvory: string;
  };
  audio: {
    /**
     * Path to a licensed instrumental track (mp3/ogg/m4a) in public/assets/audio.
     * Leave empty ('') to use the built-in, original synthesised music box
     * arrangement of "Silent Night" (public-domain melody, generated live with
     * the Web Audio API — no external files needed).
     */
    musicSrc: string;
    volume: number; // 0 – 1
  };
  /**
   * Optional photographic backdrops. Every scene is fully illustrated with
   * vector art by default; when a path is set the photograph is layered on
   * top of the illustration (and the illustration remains as a fallback if
   * the image fails to load). Use optimised WebP/AVIF files.
   */
  images: {
    envelopeBackground: string;
    wonderlandExterior: string;
    wonderlandBallroom: string;
    invitationBackground: string;
    rsvpBackground: string;
    dressCodeBackground: string;
    finaleRoom: string;
  };
}

export const invitation: InvitationConfig = {
  event: {
    title: 'A Royal Christmas',
    subtitle: 'An Evening of Magic & Togetherness',
    invitationLead: 'You are cordially invited to',
    hostedByLabel: 'Hosted with love by',
    hostName: 'The Anderson Family', // TEMPORARY
    startLocal: '2026-12-25T19:00', // TEMPORARY
    endLocal: '2026-12-25T23:30', // TEMPORARY
    timezone: 'Asia/Kuala_Lumpur',
    utcOffset: '+08:00',
    timeLabel: '7:00 PM Onwards',
    invitationNote:
      'Join us for an enchanting evening of festive dining,\njoyful celebrations and unforgettable memories.',
  },
  venue: {
    name: 'The Grand Imperial Residence', // TEMPORARY
    address: 'Jalan Ampang, Kuala Lumpur, Malaysia', // TEMPORARY
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Jalan+Ampang%2C+Kuala+Lumpur%2C+Malaysia', // TEMPORARY
  },
  rsvp: {
    deadline: '2026-12-20',
    method: 'whatsapp',
    whatsappNumber: '60120000000', // TEMPORARY placeholder — NOT a real host number
    whatsappNumberIsPlaceholder: true,
    apiEndpoint: '',
    maxGuests: 6,
    heading: 'Will You Be Joining Us?',
    message: 'Your presence would make our Christmas celebration\neven more meaningful.',
  },
  dressCode: {
    heading: 'Dress in the Colours of Christmas',
    name: 'Royal Christmas Elegance',
    description:
      'Come dressed in shades of Burgundy, Gold or Champagne\nand let us celebrate Christmas in timeless elegance.',
    swatches: [
      { name: 'Burgundy', hex: '#650D24', material: 'Velvet' },
      { name: 'Gold', hex: '#C9A45C', material: 'Satin' },
      { name: 'Champagne', hex: '#F3E5CB', material: 'Silk' },
    ],
  },
  wishes: {
    welcomeHeading: 'Welcome to Our Christmas Wonderland',
    welcomeText:
      'Where love glows brighter, laughter fills the air,\nand the magic of Christmas brings us together.',
    greetingsHeading: "Season's Greetings",
    greetings: [
      'Christmas is a season of love, gratitude and togetherness.\nIt is a time to celebrate the beautiful moments we share\nand create memories that will stay in our hearts forever.',
      'With joyful hearts and the warmth of the festive season,\nwe invite you to celebrate this magical occasion with us.',
    ],
    finaleHeading: 'The Greatest Gift of Christmas\nIs the Time We Share Together.',
    finaleText:
      'We look forward to sharing an evening filled with\nlove, laughter and Christmas magic with you.',
    finaleSignOff: 'Hope to See You There!',
    finaleGreeting: 'Merry Christmas\n& Happy New Year',
    finaleSignature: 'With Love,\nThe Anderson Family', // TEMPORARY
  },
  envelope: {
    headline: 'A Little Christmas Magic Awaits',
    hint: 'Tap the seal to reveal your invitation',
  },
  palette: {
    royalBurgundy: '#650D24',
    deepBurgundy: '#360B18',
    antiqueGold: '#C9A45C',
    richGold: '#E0BD78',
    champagne: '#F3E5CB',
    warmIvory: '#FFF6E8',
  },
  audio: {
    musicSrc: '', // e.g. 'assets/audio/christmas-instrumental.mp3'
    volume: 0.55,
  },
  images: {
    envelopeBackground: '', // e.g. 'assets/images/envelope/velvet-table.webp'
    wonderlandExterior: '', // e.g. 'assets/images/wonderland/mansion-entrance.webp'
    wonderlandBallroom: '', // e.g. 'assets/images/wonderland/ballroom.webp'
    invitationBackground: '',
    rsvpBackground: '',
    dressCodeBackground: '',
    finaleRoom: '', // e.g. 'assets/images/finale/christmas-room.webp'
  },
};

export default invitation;
