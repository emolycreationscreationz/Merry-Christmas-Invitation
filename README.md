# A Royal Christmas — Cinematic E-Invitation

_An Evening of Magic & Togetherness_

A Christmas e-invitation built mobile-first for sharing on WhatsApp. The guest breaks a gold wax seal, opens a layered 3D envelope, walks through mansion doors into a candlelit ballroom, reads the wishes, invitation, RSVP card and dress code, and ends in a snowy drawing room.

Built with **React 19 · Vite · TypeScript · Tailwind CSS 4 · GSAP + ScrollTrigger · Framer Motion**, plus canvas snow and particles and the Web Audio API.

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command             | What it does                               |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Local development with hot reload          |
| `npm run typecheck` | TypeScript check only                      |
| `npm run build`     | Type-check, then production build → `dist/` |
| `npm run preview`   | Serve the production build locally         |

Requires Node 20+.

---

## The experience

| #   | Scene                 | Component                         |
| --- | --------------------- | --------------------------------- |
| 01  | The Royal Envelope    | `EnvelopeOpening`, `RoyalEnvelope` |
| 02  | Christmas Wonderland  | `ChristmasWonderland`             |
| 03  | Season's Greetings    | `ChristmasWishes`                 |
| 04  | The Invitation        | `MainInvitation`, `EventCountdown` |
| 05  | RSVP                  | `RSVPForm`                        |
| 06  | Dress Code            | `DressCode`                       |
| 07  | Grand Finale          | `GrandFinale`                     |

Shared pieces: `Snowfall` (one global canvas), `GoldenParticles` (bursts and floating dust), `MusicController`, `SceneTransition`. All artwork is drawn in code in `components/art/`.

How it works:

- **The envelope is built from separate layers:** back, inner card, left/right/bottom folds, the flap and the seal. The flap turns on its real fold line in 3D, and the card slides out behind the front folds before moving in front of them.
- **Scenes share one coordinate system.** Wide scenes are drawn on a fixed 1200 × 1000 "stage" (`art/Stage.tsx`) that fills the screen like `object-fit: cover`. The HTML doors and the SVG mansion therefore always line up. On a phone held upright, the important content stays in the centre.
- **No scroll hijacking.** The finale uses CSS `position: sticky` with a scrubbed timeline, so guests scroll at their own pace.
- **Offscreen work is paused.** Decorative animations and particle canvases pause when their scene is offscreen, and all canvases stop while the tab is hidden.

---

## Changing the invitation details

Everything specific to a customer is in **`src/config/invitation.ts`**:

- title, subtitle, host name, the line above the title
- event start/end (**local venue time**), timezone, UTC offset, time label
- venue name, address, **Google Maps URL**
- RSVP deadline, method, **WhatsApp number**, API endpoint, maximum guests
- dress code name, description and colour swatches
- welcome, greetings and finale wording, plus the signature
- envelope wording, colour palette, music path and volume, image paths

Values marked `TEMPORARY` are placeholders. Replace them before you send the invitation.

> **Dates:** set `startLocal` / `endLocal` in the venue's local time (e.g. `2026-12-25T19:00`) and set `utcOffset` to match (Malaysia is `+08:00`). The countdown, the Google Calendar link and the `.ics` file all use these exact times, so they are correct in any guest's timezone.

The colours are also defined as Tailwind theme tokens in `src/styles/index.css` (`@theme`). If you change the palette, update both places.

---

## RSVP configuration

Submission logic is in `src/services/rsvp.ts`. The form only calls `submitRsvp()`.

### WhatsApp (default, no backend)

```ts
rsvp: {
  method: 'whatsapp',
  whatsappNumber: '60123456789',      // country code + number, digits only
  whatsappNumberIsPlaceholder: false, // hides the "preview mode" notice
}
```

The form validates the reply, writes a formatted message and opens `wa.me` so the guest can send it. The confirmation screen is honest: it says the reply is **ready in WhatsApp** and that the guest still has to tap **Send**. It never claims the RSVP was received.

### Your own API or database

```ts
rsvp: { method: 'api', apiEndpoint: 'https://example.com/rsvp' }
```

The form POSTs JSON: `{ fullName, phone, attendance: 'accept'|'decline', guests, message, event, submittedAt }`. Any `2xx` response shows "Your RSVP has been received". Any other response, or a network failure, shows an error and the guest can retry. To use Firebase, Supabase, a Google Sheets Apps Script, Formspree or similar, add an `RsvpSubmitter` to the `submitters` map.

Validation covers: required name and phone (8–15 digits), attendance, and a whole-number guest count from 1 to `maxGuests`. The guest count is hidden when the guest declines. After the deadline the form is replaced by a "closed" notice.

---

## Images and audio

- **Images:** every scene is illustrated in vector art, so no photos are needed. To add your own (original or licensed, no watermarks, WebP/AVIF), put them in `public/assets/images/<scene>/` and set their paths in `config.images`. A photo is layered over the illustration. If it fails to load, it hides itself and the illustration shows. See `public/assets/images/README.md`.
- **Music:** by default the invitation plays an **original synthesised arrangement of "Silent Night"** (public domain), made live with the Web Audio API. To use a recording, add a licensed track to `public/assets/audio/` and set `audio.musicSrc`. Music starts only after the guest breaks the seal, fades in, loops, pauses when the tab is hidden, and the floating gold button mutes it. See `public/assets/audio/README.md`.
- **Fonts:** self-hosted through `@fontsource` (Latin subsets only).

---

## Accessibility and fallbacks

- **Reduced motion:** with `prefers-reduced-motion`, the envelope opens with a short fade, the door and camera moves are skipped, text appears without animation, and snow is still.
- **Keyboard:** the wax seal is a real `<button>`. There is a hidden "Skip the opening animation" link and a "Skip to event details" link that appear on keyboard focus.
- **Readable without animation:** content is visible by default and is only hidden right before an animation starts. A `<noscript>` block shows the event details if JavaScript is off.
- **Form:** every field has a label. Errors are announced (`aria-live`), invalid fields are marked with `aria-invalid`, and focus moves to the first invalid field.
- **Mobile:** safe-area insets are respected, there is no horizontal overflow, and touch targets are at least 48 px.

---

## Deploying to GitHub Pages

The build uses relative paths (`base: './'` in `vite.config.ts`), so it works on a project page (`https://<user>.github.io/<repo>/`) without changes.

1. Push to `main`. The workflow `.github/workflows/deploy.yml` builds and deploys automatically.
2. Once only, in the repository go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. To deploy from another branch, run the workflow manually (**Actions → Deploy to GitHub Pages → Run workflow**) or add the branch to `on.push.branches`.

`dist/` also works on Netlify, Vercel, Cloudflare Pages or any static host.

---

## Project structure

```
src/
  App.tsx                 scene order, envelope ↔ experience flow, lazy loading
  config/invitation.ts    ← all customer content
  components/
    RoyalEnvelope.tsx     layered envelope (back, card, folds, flap, seal)
    EnvelopeOpening.tsx   scene 01 + opening timeline
    ChristmasWonderland.tsx, ChristmasWishes.tsx, MainInvitation.tsx,
    EventCountdown.tsx, RSVPForm.tsx, DressCode.tsx, GrandFinale.tsx
    Snowfall.tsx, GoldenParticles.tsx, MusicController.tsx, SceneTransition.tsx, Scene.tsx
    art/                  SvgDefs, Decor (pine, baubles, tree, chandelier…), Scenes, Stage, Icons
  hooks/                  useReducedMotion, useInView, useScrollReveal
  services/rsvp.ts        RSVP submitters (WhatsApp / API) + validation
  utils/                  date, calendar (.ics + Google), audio engine, assets, random
  styles/index.css        Tailwind theme, textures, keyframes
public/assets/            images/<scene>/, audio/, fonts/
```
