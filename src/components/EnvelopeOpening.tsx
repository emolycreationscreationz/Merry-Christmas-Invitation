/**
 * SCENE 01 — The Royal Christmas Envelope.
 * Full-screen velvet tablescape + the layered envelope + the opening timeline.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { invitation } from '../config/invitation';
import { assetUrl } from '../utils/assets';
import { sound } from '../utils/audio';
import { prefersReducedMotion } from '../hooks/useReducedMotion';
import RoyalEnvelope, { type EnvelopeHandle } from './RoyalEnvelope';
import { goldenBurst } from './GoldenParticles';
import { Bauble, Bow, FairyLights, PineBranch } from './art/Decor';

interface Props {
  /** Called once the card fills the screen and the golden light peaks. */
  onOpened: () => void;
  /** Called the moment the guest breaks the seal (first interaction). */
  onFirstInteraction: () => void;
}

/** Corner arrangement: pine, baubles, silk ribbon. Mirrored per corner via CSS. */
function CornerArrangement({ seed }: { seed: number }) {
  return (
    <svg viewBox="0 0 520 420" className="h-full w-full overflow-visible" aria-hidden="true">
      <path d="M-60 250 C40 200 90 280 180 230 S300 120 330 40" stroke="url(#g-champagne-ribbon)" strokeWidth={18} fill="none" opacity={0.85} strokeLinecap="round" />
      <path d="M-60 250 C40 200 90 280 180 230 S300 120 330 40" stroke="#fff" strokeOpacity={0.25} strokeWidth={3} fill="none" transform="translate(0 -5)" />
      <g className="anim-branch" style={{ ['--tw-delay' as string]: `${seed * 0.7}s` }}>
        <PineBranch seed={seed} length={420} transform="translate(-30 40) rotate(18)" />
      </g>
      <g className="anim-branch" style={{ ['--tw-delay' as string]: `${seed * 0.3 + 1}s`, ['--tw-dur' as string]: '11s' }}>
        <PineBranch seed={seed + 7} length={330} transform="translate(-20 150) rotate(-6)" />
      </g>
      <PineBranch seed={seed + 13} length={260} transform="translate(40 -30) rotate(62)" density={0.8} />
      <Bauble x={190} y={190} r={30} variant="burgundy" />
      <Bauble x={250} y={150} r={20} variant="gold" fluted />
      <Bauble x={140} y={250} r={22} variant="champagne" />
      <Bauble x={300} y={230} r={14} variant="gold" />
      <Bow x={110} y={130} s={0.8} color="champagne" />
      <FairyLights from={[0, 70]} ctrl={[200, 170]} to={[380, 20]} count={12} seed={seed + 2} size={1.2} />
    </svg>
  );
}

export default function EnvelopeOpening({ onOpened, onFirstInteraction }: Props) {
  const env = useRef<EnvelopeHandle>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [opening, setOpening] = useState(false);
  const bg = invitation.images.envelopeBackground;

  // Entrance: the envelope settles onto the velvet.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(env.current?.root ?? [], { y: 40, opacity: 0, rotateX: 12, duration: 1.6, ease: 'power3.out', delay: 0.2 });
      gsap.from(headRef.current, { y: -16, opacity: 0, duration: 1.6, ease: 'power2.out', delay: 0.5 });
      gsap.from(hintRef.current, { opacity: 0, duration: 1.4, delay: 1.4 });
    }, sceneRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => () => void tlRef.current?.kill(), []);

  const open = useCallback(() => {
    if (opening) return;
    const e = env.current;
    if (!e?.root || !e.card || !e.flap || !e.seal || !e.sealLeft || !e.sealRight || !e.front || !e.back) return;
    setOpening(true);
    onFirstInteraction();
    sound.unlock();
    sound.startMusic();

    const sealRect = e.seal.getBoundingClientRect();
    const sx = sealRect.left + sealRect.width / 2;
    const sy = sealRect.top + sealRect.height / 2;
    const envH = e.root.offsetHeight;
    const reduced = prefersReducedMotion();

    if (reduced) {
      sound.sfxSeal();
      goldenBurst(sx, sy, 20, 0.6);
      tlRef.current = gsap
        .timeline({ onComplete: onOpened })
        .to([e.seal, headRef.current, hintRef.current], { opacity: 0, duration: 0.4 })
        .set(e.flap, { rotateX: 180, zIndex: 0 })
        .set(e.card, { y: -envH * 0.55 })
        .to(glowRef.current, { opacity: 1, duration: 0.6 }, '+=0.4');
      return;
    }

    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, onComplete: onOpened });
    tlRef.current = tl;

    // 1 · the seal yields under the touch
    tl.to(e.seal, { scale: 0.9, duration: 0.14, ease: 'power2.out' })
      .to(e.seal, { scale: 1.05, duration: 0.22, ease: 'back.out(3)' })
      .to([headRef.current, hintRef.current], { opacity: 0, y: (i) => (i ? 10 : -10), duration: 0.8, ease: 'power2.out' }, 0.1)
      // 2 · it cracks along the seam and the halves fall away
      .add(() => {
        sound.sfxSeal();
        goldenBurst(sx, sy, 90, 1);
        sound.sfxSparkle(0.05);
      }, 0.36)
      .to(e.sealLeft, { x: -26, y: 34, rotate: -28, opacity: 0, duration: 1.1, ease: 'power2.in' }, 0.38)
      .to(e.sealRight, { x: 26, y: 40, rotate: 24, opacity: 0, duration: 1.1, ease: 'power2.in' }, 0.38)
      .set(e.seal, { pointerEvents: 'none' }, 0.4)
      .to(e.seal.querySelectorAll(':scope > span'), { opacity: 0, duration: 0.5 }, 0.4)
      // 3 · the flap lifts around its real fold line
      .add(() => sound.sfxFlap(), 0.6)
      .to(e.flap, { rotateX: 180, duration: 1.35, ease: 'power2.inOut' }, 0.6)
      .set(e.flap, { zIndex: 0 }, 1.28) // passes vertical → now behind the card
      // camera eases in & tilts up with the action
      .to(cameraRef.current, { scale: 1.08, y: envH * 0.22, duration: 3.2, ease: 'power1.inOut' }, 0.7)
      // 4 · the card slides out of the pocket (still masked by the front folds)
      .add(() => sound.sfxPaper(0, 1.4), 1.75)
      .to(e.card, { y: -envH * 1.0, duration: 1.7, ease: 'power2.inOut' }, 1.75)
      // fully clear of the pocket → bring it in front of the envelope
      .set(e.card, { zIndex: 7 }, 3.45)
      // 5 · the envelope sinks away, the card comes towards the camera
      .to([e.back, e.front, e.flap, e.shadow], { y: envH * 0.6, opacity: 0, duration: 1.3, ease: 'power2.in' }, 3.45)
      .to(
        e.card,
        {
          x: () => {
            const r = e.card!.getBoundingClientRect();
            return `+=${window.innerWidth / 2 - (r.left + r.width / 2)}`;
          },
          y: () => {
            const r = e.card!.getBoundingClientRect();
            return `+=${window.innerHeight / 2 - (r.top + r.height / 2)}`;
          },
          scale: () => {
            const r = e.card!.getBoundingClientRect();
            return Math.min((window.innerWidth * 0.92) / r.width, (window.innerHeight * 0.8) / r.height) * 1.0;
          },
          rotateX: 0,
          duration: 1.5,
          ease: 'power2.inOut',
        },
        3.5,
      )
      .add(() => {
        sound.sfxSparkle();
        goldenBurst(window.innerWidth / 2, window.innerHeight / 2, 60, 1.6);
      }, 4.6)
      // 6 · warm golden light floods the screen
      .to(glowRef.current, { opacity: 1, duration: 1.1, ease: 'power1.in' }, 4.6);
  }, [opening, onOpened, onFirstInteraction]);

  return (
    <div ref={sceneRef} className="velvet grain fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label="Your Christmas invitation envelope">
      {bg && <img src={assetUrl(bg)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-90" onError={(ev) => (ev.currentTarget.style.display = 'none')} />}

      <div ref={cameraRef} className="absolute inset-0 will-change-transform">
        {/* corner arrangements */}
        <div className="pointer-events-none absolute -left-[8%] -top-[8%] w-[min(64vw,520px)] opacity-95">
          <CornerArrangement seed={3} />
        </div>
        <div className="pointer-events-none absolute -right-[8%] -top-[8%] w-[min(64vw,520px)] -scale-x-100 opacity-95">
          <CornerArrangement seed={9} />
        </div>
        <div className="pointer-events-none absolute -bottom-[7%] -left-[8%] w-[min(58vw,480px)] -scale-y-100 opacity-90">
          <CornerArrangement seed={15} />
        </div>
        <div className="pointer-events-none absolute -bottom-[7%] -right-[8%] w-[min(58vw,480px)] -scale-100 opacity-90">
          <CornerArrangement seed={21} />
        </div>

        {/* warm pool of candlelight on the velvet */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[90vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(224,189,120,0.22),transparent_62%)]" />

        <div className="relative flex h-full flex-col items-center justify-center px-5 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
          <div ref={headRef} className="mb-[clamp(1.6rem,6svh,3.4rem)] text-center">
            <p className="font-serif text-[clamp(0.72rem,2.8vw,0.95rem)] uppercase tracking-[0.45em] text-gold-rich/85">Merry Christmas</p>
            <h1 className="glow-text mx-auto mt-3 max-w-[18ch] font-display text-[clamp(1.45rem,6.4vw,2.9rem)] leading-[1.2] text-gold-foil shimmer">
              {invitation.envelope.headline}
            </h1>
          </div>

          <RoyalEnvelope ref={env} onSealActivate={open} disabled={opening} />

          <p ref={hintRef} className="mt-[clamp(1.8rem,7svh,3.6rem)] flex items-center gap-3 font-serif text-[clamp(1rem,4vw,1.3rem)] italic text-champagne/90">
            <span className="gold-rule inline-block w-8" />
            {invitation.envelope.hint}
            <span className="gold-rule inline-block w-8" />
          </p>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(10,2,5,0.7)_100%)]" />

      {/* golden light that carries us into the next scene */}
      <div
        ref={glowRef}
        className="pointer-events-none absolute inset-0 z-[60] opacity-0"
        style={{ background: 'radial-gradient(circle at 50% 50%, #fff8e6 0%, #f3dfae 35%, #e0bd78 70%, #c9a45c 100%)' }}
      />

      <button
        type="button"
        onClick={() => {
          onFirstInteraction();
          sound.unlock();
          sound.startMusic();
          onOpened();
        }}
        className="sr-only-focusable absolute bottom-4 right-4 z-[70] rounded-full bg-burgundy-deep/80 px-4 py-2 font-serif text-champagne"
      >
        Skip the opening animation
      </button>
    </div>
  );
}
