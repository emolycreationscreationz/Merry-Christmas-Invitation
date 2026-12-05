/**
 * The physical envelope, built from separate layers so it can be opened like
 * a real one:
 *
 *   back  →  inner card  →  side folds + bottom fold (front pocket)  →  flap  →  wax seal
 *
 * Stacking is controlled with z-index on a flat (non preserve-3d) container,
 * which behaves identically in Safari, Chrome and Firefox; only the flap
 * itself is a 3D object (two faces, backface hidden).
 */
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { invitation } from '../config/invitation';
import { Flourish, SnowflakeEmblem } from './art/Decor';

export interface EnvelopeHandle {
  root: HTMLDivElement | null;
  back: HTMLDivElement | null;
  card: HTMLDivElement | null;
  front: HTMLDivElement | null;
  flap: HTMLDivElement | null;
  seal: HTMLButtonElement | null;
  sealLeft: HTMLDivElement | null;
  sealRight: HTMLDivElement | null;
  shadow: HTMLDivElement | null;
}

interface Props {
  onSealActivate: () => void;
  disabled?: boolean;
}

const FLAP_DEPTH = 0.56; // flap tip position, fraction of envelope height
const CRACK_LEFT = 'polygon(0 0, 53% 0, 47% 18%, 55% 36%, 46% 55%, 54% 73%, 48% 100%, 0 100%)';
const CRACK_RIGHT = 'polygon(53% 0, 100% 0, 100% 100%, 48% 100%, 54% 73%, 46% 55%, 55% 36%, 47% 18%)';

function WaxSeal() {
  // Irregular wax blob outline
  const blob =
    'M50 3 C60 2 66 7 74 8 C83 10 86 18 91 25 C96 32 97 40 97 50 C98 60 93 66 90 74 C86 83 78 86 70 91 C62 96 56 97 48 97 C39 98 33 93 25 90 C17 86 13 78 8 70 C4 62 3 56 3 48 C3 39 8 33 11 25 C15 17 22 13 30 9 C37 5 43 4 50 3Z';
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="seal-wax" cx=".38" cy=".32" r=".8">
          <stop offset="0" stopColor="#fff0c4" />
          <stop offset=".22" stopColor="#e6c682" />
          <stop offset=".55" stopColor="#c09550" />
          <stop offset=".85" stopColor="#8b6326" />
          <stop offset="1" stopColor="#5a3d12" />
        </radialGradient>
        <radialGradient id="seal-inner" cx=".5" cy=".42" r=".6">
          <stop offset="0" stopColor="#d9b56c" />
          <stop offset=".8" stopColor="#a87d38" />
          <stop offset="1" stopColor="#7b5520" />
        </radialGradient>
      </defs>
      <path d={blob} fill="url(#seal-wax)" />
      <path d={blob} fill="none" stroke="#fff3cf" strokeOpacity=".35" strokeWidth="1" transform="translate(-0.6 -0.6)" />
      <circle cx="50" cy="50" r="33" fill="url(#seal-inner)" />
      <circle cx="50" cy="50" r="33" fill="none" stroke="#6e4b17" strokeWidth="1.6" />
      <circle cx="50" cy="50" r="30" fill="none" stroke="#f7e0a6" strokeWidth=".7" strokeOpacity=".7" />
      {/* embossed snowflake: shadow + highlight */}
      <g transform="translate(50.8 51)" stroke="#5a3c10" strokeOpacity=".75">
        <SnowflakeEmblem r={21} stroke={3} />
      </g>
      <g transform="translate(49.4 49.4)" stroke="#fff1c9" strokeOpacity=".95">
        <SnowflakeEmblem r={21} stroke={2.2} />
      </g>
      <ellipse cx="34" cy="26" rx="12" ry="6" fill="#fff" opacity=".28" transform="rotate(-30 34 26)" />
    </svg>
  );
}

function CardFace() {
  const { event } = invitation;
  return (
    <div className="paper relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-[3px] px-[7%] text-center shadow-[0_2px_10px_rgba(0,0,0,0.25)]">
      <div className="pointer-events-none absolute inset-[5%] rounded-[2px] border border-gold/70" />
      <div className="pointer-events-none absolute inset-[7%] rounded-[2px] border border-gold/35" />
      <p className="font-serif text-[clamp(0.5rem,2.3vw,0.78rem)] font-semibold uppercase tracking-[0.3em] text-burgundy/80">{event.invitationLead}</p>
      <Flourish width={120} className="my-[3%] w-[38%] h-auto" />
      <h2 className="font-display text-[clamp(1.05rem,5.4vw,1.95rem)] leading-tight font-bold text-burgundy">{event.title}</h2>
      <p className="mt-[3%] font-serif text-[clamp(0.62rem,2.8vw,0.98rem)] italic text-burgundy-deep/80">{event.subtitle}</p>
    </div>
  );
}

const RoyalEnvelope = forwardRef<EnvelopeHandle, Props>(function RoyalEnvelope({ onSealActivate, disabled }, ref) {
  const root = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const flap = useRef<HTMLDivElement>(null);
  const seal = useRef<HTMLButtonElement>(null);
  const sealLeft = useRef<HTMLDivElement>(null);
  const sealRight = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    root: root.current,
    back: back.current,
    card: card.current,
    front: front.current,
    flap: flap.current,
    seal: seal.current,
    sealLeft: sealLeft.current,
    sealRight: sealRight.current,
    shadow: shadow.current,
  }));

  const tipY = FLAP_DEPTH * 100;

  return (
    <div
      ref={root}
      className="relative"
      style={{
        width: 'min(86vw, 560px, 92svh)',
        aspectRatio: '1.45 / 1',
        perspective: '1400px',
        WebkitPerspective: '1400px',
      }}
    >
      {/* soft contact shadow on the velvet */}
      <div ref={shadow} className="absolute -inset-x-[6%] -bottom-[9%] h-[30%] rounded-[50%] bg-black/55 blur-2xl" />

      {/* 1 · back of the envelope (inside, with champagne damask lining) */}
      <div ref={back} className="paper-burgundy absolute inset-0 z-[1] overflow-hidden rounded-[6px] shadow-[0_30px_60px_-10px_rgba(0,0,0,0.65),0_8px_18px_rgba(0,0,0,0.4)]">
        <div
          className="absolute inset-[2.5%] rounded-[3px] opacity-90"
          style={{
            background:
              'radial-gradient(circle at 50% 0%, rgba(255,246,232,.5), transparent 60%), repeating-linear-gradient(45deg, rgba(201,164,92,.22) 0 1px, transparent 1px 14px), repeating-linear-gradient(-45deg, rgba(201,164,92,.22) 0 1px, transparent 1px 14px), #e9d6b1',
          }}
        />
      </div>

      {/* 2 · the invitation card, sitting inside */}
      <div ref={card} className="absolute left-[5%] top-[6%] z-[2] h-[90%] w-[90%] will-change-transform">
        <CardFace />
      </div>

      {/* 3 · front pocket: left fold, right fold, bottom fold */}
      <div ref={front} className="pointer-events-none absolute inset-0 z-[3]">
        <svg viewBox="0 0 145 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="env-left" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#5a0b20" />
              <stop offset="1" stopColor="#74122e" />
            </linearGradient>
            <linearGradient id="env-right" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0" stopColor="#4d091b" />
              <stop offset="1" stopColor="#6b1029" />
            </linearGradient>
            <linearGradient id="env-bottom" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#5e0c22" />
              <stop offset="1" stopColor="#841a36" />
            </linearGradient>
          </defs>
          {/* left fold */}
          <path d="M0 3 Q0 0 3 0.8 L74 55 L0 100 Z" fill="url(#env-left)" />
          {/* right fold */}
          <path d="M145 3 Q145 0 142 0.8 L71 55 L145 100 Z" fill="url(#env-right)" />
          {/* bottom fold */}
          <path d="M0 100 L66 50 Q72.5 45.5 79 50 L145 100 Z" fill="url(#env-bottom)" />
          {/* fold shading */}
          <path d="M0 100 L66 50 Q72.5 45.5 79 50 L145 100" fill="none" stroke="#2a0510" strokeOpacity=".45" strokeWidth=".8" vectorEffect="non-scaling-stroke" />
          <path d="M0.4 99 L66 49.4 Q72.5 45 79 49.4 L144.6 99" fill="none" stroke="#e0bd78" strokeOpacity=".35" strokeWidth=".6" vectorEffect="non-scaling-stroke" />
          {/* gold foil border */}
          <path d="M4 96 L4 6 M141 6 L141 96 L4 96" fill="none" stroke="url(#g-gold)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
          <path d="M6.5 93.5 L6.5 9 M138.5 9 L138.5 93.5 L6.5 93.5" fill="none" stroke="url(#g-gold)" strokeOpacity=".55" strokeWidth=".7" vectorEffect="non-scaling-stroke" />
        </svg>
        {/* paper grain */}
        <div className="grain absolute inset-0 overflow-hidden rounded-[6px] [clip-path:polygon(0_0,50%_55%,100%_0,100%_100%,0_100%)]" />
      </div>

      {/* 4 · top triangular flap, hinged on the top edge */}
      <div
        ref={flap}
        className="absolute inset-x-0 top-0 z-[4] will-change-transform"
        style={{
          height: `${tipY + 3}%`,
          transformOrigin: '50% 0%',
          transformStyle: 'preserve-3d',
          WebkitTransformStyle: 'preserve-3d',
        }}
      >
        {/* outside face */}
        <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}>
          <svg viewBox="0 0 145 59" preserveAspectRatio="none" className="h-full w-full overflow-visible drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)]" aria-hidden="true">
            <defs>
              <linearGradient id="env-flap" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#6e1029" />
                <stop offset=".7" stopColor="#7d1631" />
                <stop offset="1" stopColor="#8e1f3c" />
              </linearGradient>
            </defs>
            <path d="M1 0 L144 0 Q145 0 144 1.2 L77 55.5 Q72.5 59 68 55.5 L1 1.2 Q0 0 1 0Z" fill="url(#env-flap)" />
            <path d="M8 3.5 L137 3.5 L74.5 52.5 Q72.5 54 70.5 52.5 Z" fill="none" stroke="url(#g-gold)" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
            <path d="M14 6 L131 6 L73.7 50.6 Q72.5 51.4 71.3 50.6 Z" fill="none" stroke="url(#g-gold)" strokeOpacity=".5" strokeWidth=".7" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        {/* inside face (lining), visible once the flap passes 90° */}
        <div
          className="absolute inset-0"
          style={{ transform: 'rotateX(180deg)', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
        >
          <svg viewBox="0 0 145 59" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
            <defs>
              <pattern id="env-damask" width="8" height="8" patternUnits="userSpaceOnUse">
                <rect width="8" height="8" fill="#ecdab6" />
                <path d="M4 0 L8 4 L4 8 L0 4Z" fill="none" stroke="#c9a45c" strokeOpacity=".45" strokeWidth=".35" />
              </pattern>
            </defs>
            {/* mirrored vertically by rotateX, so the tip is drawn at the top here */}
            <path d="M1 59 L144 59 Q145 59 144 57.8 L77 3.5 Q72.5 0 68 3.5 L1 57.8 Q0 59 1 59Z" fill="url(#env-damask)" />
            <path d="M1 59 L144 59 Q145 59 144 57.8 L77 3.5 Q72.5 0 68 3.5 L1 57.8 Q0 59 1 59Z" fill="none" stroke="#8b6a35" strokeOpacity=".5" strokeWidth=".6" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </div>

      {/* 5 · raised antique-gold wax seal (the interactive element) */}
      <button
        ref={seal}
        type="button"
        onClick={onSealActivate}
        disabled={disabled}
        aria-label="Break the wax seal to open your invitation"
        className="group absolute left-1/2 z-[6] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-0 bg-transparent p-0 outline-offset-8"
        style={{ top: `${tipY - 1}%`, width: 'clamp(76px, 23%, 128px)', aspectRatio: '1' }}
      >
        <span className="absolute inset-[6%] rounded-full" style={{ animation: 'seal-breathe 3.2s ease-in-out infinite' }} />
        <span className="absolute inset-0 rounded-full shadow-[0_6px_14px_rgba(0,0,0,0.55),0_2px_3px_rgba(0,0,0,0.4)] transition-transform duration-500 group-hover:scale-[1.04]" />
        <div ref={sealLeft} className="absolute inset-0 will-change-transform" style={{ clipPath: CRACK_LEFT, WebkitClipPath: CRACK_LEFT }}>
          <WaxSeal />
        </div>
        <div ref={sealRight} className="absolute inset-0 will-change-transform" style={{ clipPath: CRACK_RIGHT, WebkitClipPath: CRACK_RIGHT }}>
          <WaxSeal />
        </div>
      </button>
    </div>
  );
});

export default RoyalEnvelope;
