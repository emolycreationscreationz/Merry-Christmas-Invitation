/**
 * SCENE 04 — The Main Christmas Invitation.
 * One cohesive, royal invitation card: hierarchy, calendar-style date,
 * gold icons, directions + calendar actions and the live countdown.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { invitation } from '../config/invitation';
import { eventDateParts } from '../utils/date';
import { downloadIcs, googleCalendarUrl } from '../utils/calendar';
import { assetUrl } from '../utils/assets';
import { useParallax, useScrollReveal } from '../hooks/useScrollReveal';
import Scene from './Scene';
import EventCountdown from './EventCountdown';
import { Bauble, Bow, FairyLights, Flourish, GoldCorner, PineBranch } from './art/Decor';
import { IconCalendar, IconClock, IconPin } from './art/Icons';

function RibbonSash() {
  return (
    <svg viewBox="0 0 300 300" className="h-full w-full overflow-visible" aria-hidden="true">
      <path d="M-40 120 L120 -40 L190 -40 L-40 190Z" fill="url(#g-burgundy-v)" />
      <path d="M-40 120 L120 -40 M190 -40 L-40 190" stroke="url(#g-gold)" strokeWidth={3} />
      <path d="M-40 132 L132 -40 M178 -40 L-40 178" stroke="#e0bd78" strokeOpacity={0.4} strokeWidth={1} />
    </svg>
  );
}

function BranchCluster({ seed }: { seed: number }) {
  return (
    <svg viewBox="0 0 520 300" className="h-full w-full overflow-visible" aria-hidden="true">
      <g className="anim-branch" style={{ ['--tw-delay' as string]: `${seed % 3}s` }}>
        <PineBranch seed={seed} length={430} transform="translate(-20 120) rotate(-8)" />
        <PineBranch seed={seed + 1} length={330} transform="translate(0 170) rotate(14)" density={0.9} />
      </g>
      <Bauble x={250} y={150} r={30} variant="burgundy" />
      <Bauble x={310} y={190} r={20} variant="gold" fluted />
      <Bauble x={200} y={205} r={17} variant="champagne" />
      <Bow x={140} y={130} s={0.75} color="burgundy" />
      <FairyLights from={[0, 90]} ctrl={[220, 240]} to={[420, 120]} count={12} seed={seed + 3} wire={false} />
    </svg>
  );
}

function DetailRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-3">
        <span className="gold-rule inline-block w-6" />
        {icon}
        <span className="gold-rule inline-block w-6" />
      </div>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

function CalendarMenu() {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== 'Escape') return;
      if (e instanceof PointerEvent && wrap.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <div ref={wrap} className="relative">
      <button type="button" className="btn-gold w-full sm:w-auto" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen((o) => !o)}>
        <IconCalendar className="h-5 w-5 [&_*]:stroke-burgundy-deep" />
        Add to Calendar
      </button>
      {open && (
        <div role="menu" className="paper absolute bottom-[calc(100%+0.6rem)] left-1/2 z-20 w-64 -translate-x-1/2 overflow-hidden rounded-xl border border-gold/60 text-left shadow-[0_18px_40px_rgba(0,0,0,0.35)]">
          <a
            role="menuitem"
            href={googleCalendarUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="block px-5 py-3.5 font-serif text-lg text-burgundy transition hover:bg-gold/15"
            onClick={() => setOpen(false)}
          >
            Google Calendar
          </a>
          <div className="gold-rule mx-4" />
          <button
            role="menuitem"
            type="button"
            className="block w-full px-5 py-3.5 text-left font-serif text-lg text-burgundy transition hover:bg-gold/15"
            onClick={() => {
              downloadIcs();
              setOpen(false);
            }}
          >
            Apple / Outlook (.ics)
          </button>
        </div>
      )}
    </div>
  );
}

export default function MainInvitation() {
  const ref = useRef<HTMLElement>(null);
  useScrollReveal(ref, { stagger: 0.1 });
  useParallax(ref);
  const { event, venue, images } = invitation;
  const d = eventDateParts;

  return (
    <Scene ref={ref} id="invitation" labelledBy="invitation-title" className="overflow-hidden bg-burgundy-deep px-4 py-[10svh]">
      {images.invitationBackground && <img src={assetUrl(images.invitationBackground)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-50" onError={(e) => (e.currentTarget.style.display = 'none')} />}
      {/* bokeh */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {[
          [12, 18, 140],
          [84, 12, 180],
          [8, 72, 200],
          [90, 80, 150],
          [50, 4, 120],
          [70, 94, 160],
        ].map(([l, t, s], i) => (
          <span key={i} className="anim-twinkle absolute rounded-full bg-[radial-gradient(circle,rgba(224,189,120,0.35),transparent_65%)]" style={{ left: `${l}%`, top: `${t}%`, width: s, height: s, ['--tw-dur' as string]: `${5 + i}s`, ['--tw-delay' as string]: `${i * 0.7}s` }} />
        ))}
      </div>

      <div className="relative mx-auto max-w-[720px]">
        {/* framing decorations */}
        <div className="pointer-events-none absolute -left-[30%] -top-[12%] z-10 w-[min(64vw,460px)] sm:-left-[26%] sm:-top-[9%]" data-parallax="0.18" style={{ aspectRatio: '520/300' }}>
          <BranchCluster seed={101} />
        </div>
        <div className="pointer-events-none absolute -bottom-[11%] -right-[30%] z-10 w-[min(64vw,460px)] -scale-100 sm:-bottom-[7%] sm:-right-[26%]" data-parallax="0.22" style={{ aspectRatio: '520/300' }}>
          <BranchCluster seed={111} />
        </div>

        <article className="paper relative overflow-hidden rounded-[6px] px-[clamp(1.4rem,7vw,4.5rem)] pb-[clamp(2.8rem,9vw,4.5rem)] pt-[clamp(3.4rem,11vw,5.5rem)] text-center shadow-[0_50px_100px_-30px_rgba(0,0,0,0.8),0_0_0_1px_rgba(201,164,92,0.45)]">
          <div className="pointer-events-none absolute right-0 top-0 h-[clamp(90px,24vw,150px)] w-[clamp(90px,24vw,150px)] -scale-x-100">
            <RibbonSash />
          </div>
          <div className="pointer-events-none absolute bottom-0 left-0 h-[clamp(90px,24vw,150px)] w-[clamp(90px,24vw,150px)] -scale-y-100">
            <RibbonSash />
          </div>
          <div className="pointer-events-none absolute inset-[10px] rounded-[3px] border-[1.5px] border-gold/70" />
          <div className="pointer-events-none absolute inset-[16px] rounded-[2px] border border-gold/40" />
          <GoldCorner className="pointer-events-none absolute left-3 top-3 w-[clamp(56px,13vw,92px)]" />
          <GoldCorner className="pointer-events-none absolute bottom-3 right-3 w-[clamp(56px,13vw,92px)] -scale-100" />

          <p data-reveal className="font-serif text-[clamp(0.72rem,2.8vw,0.9rem)] font-semibold uppercase tracking-[0.26em] text-burgundy/80 sm:tracking-[0.42em]">
            {event.invitationLead}
          </p>
          <h2 id="invitation-title" data-reveal className="mt-5 font-display text-[clamp(2.1rem,9.6vw,4rem)] font-bold leading-[1.08] text-burgundy text-emboss">
            {event.title}
          </h2>
          <p data-reveal className="mt-3 font-serif text-[clamp(1.15rem,4.6vw,1.6rem)] italic text-burgundy-deep/85">
            {event.subtitle}
          </p>
          <div data-reveal className="my-7 flex justify-center">
            <Flourish width={230} />
          </div>
          <p data-reveal className="font-serif text-[clamp(0.85rem,3.2vw,1rem)] uppercase tracking-[0.32em] text-burgundy/75">
            {event.hostedByLabel}
          </p>
          <p data-reveal className="mt-1 font-script text-[clamp(2.3rem,10vw,3.4rem)] leading-tight text-burgundy">
            {event.hostName}
          </p>

          {/* date — classic invitation calendar arrangement */}
          <div data-reveal className="mx-auto mt-9 max-w-[420px]">
            <DetailRow icon={<IconCalendar />} label="Date">
              <p className="mt-1 font-serif text-[clamp(0.95rem,3.8vw,1.15rem)] font-semibold uppercase tracking-[0.5em] text-gold">{d.month}</p>
              <div className="mt-2 grid w-full grid-cols-[1fr_auto_1fr] items-center gap-3">
                <span className="border-y border-gold/60 py-2 font-serif text-[clamp(0.85rem,3.4vw,1.05rem)] font-semibold uppercase tracking-[0.3em] text-burgundy">{d.weekday}</span>
                <span className="px-2 font-display text-[clamp(3.4rem,15vw,5rem)] font-bold leading-none text-burgundy">{d.day}</span>
                <span className="border-y border-gold/60 py-2 font-serif text-[clamp(0.85rem,3.4vw,1.05rem)] font-semibold uppercase tracking-[0.3em] text-burgundy">{d.year}</span>
              </div>
            </DetailRow>
          </div>

          <div data-reveal className="mt-8">
            <DetailRow icon={<IconClock />} label="Time">
              <p className="font-serif text-[clamp(1.05rem,4.2vw,1.3rem)] font-semibold uppercase tracking-[0.28em] text-burgundy">{event.timeLabel}</p>
            </DetailRow>
          </div>

          <div data-reveal className="mt-8">
            <DetailRow icon={<IconPin />} label="Venue">
              <p className="font-display text-[clamp(1.1rem,4.6vw,1.5rem)] font-bold text-burgundy">{venue.name}</p>
              <p className="font-serif text-[clamp(1.05rem,4.2vw,1.25rem)] text-burgundy-deep/85">{venue.address}</p>
            </DetailRow>
          </div>

          <p data-reveal className="mx-auto mt-9 max-w-[36ch] font-serif text-[clamp(1.12rem,4.3vw,1.35rem)] leading-relaxed italic text-burgundy-deep/90">
            &ldquo;{event.invitationNote.replace('\n', ' ')}&rdquo;
          </p>

          <div data-reveal className="mx-auto mt-9 flex max-w-[460px] flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <a className="btn-outline" href={venue.googleMapsUrl} target="_blank" rel="noopener noreferrer">
              <IconPin className="h-5 w-5" />
              Get Directions
            </a>
            <CalendarMenu />
          </div>

          <div data-reveal className="mt-11">
            <div className="gold-rule mx-auto mb-8 w-2/3" />
            <EventCountdown />
          </div>
        </article>
      </div>
    </Scene>
  );
}
