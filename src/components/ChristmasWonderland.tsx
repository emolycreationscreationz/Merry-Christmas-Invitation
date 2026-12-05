/**
 * SCENE 02 — Enter the Christmas Wonderland.
 * The mansion doors swing open in real 3D, the camera travels through the
 * doorway and the ballroom unfolds in parallax depth.
 */
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { invitation } from '../config/invitation';
import { assetUrl } from '../utils/assets';
import { sound } from '../utils/audio';
import { prefersReducedMotion } from '../hooks/useReducedMotion';
import { Stage, at } from './art/Stage';
import { BallroomBack, BallroomChandeliers, BallroomFront, BallroomMid, DOORWAY, DoorLeaf, DoorWreath, MansionExterior } from './art/Scenes';
import GoldenParticles from './GoldenParticles';
import { Flourish } from './art/Decor';

gsap.registerPlugin(ScrollTrigger);

export default function ChristmasWonderland({ active }: { active: boolean }) {
  const section = useRef<HTMLElement>(null);
  const ballroom = useRef<HTMLDivElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const mid = useRef<HTMLDivElement>(null);
  const chand = useRef<HTMLDivElement>(null);
  const fg = useRef<HTMLDivElement>(null);
  const exteriorWrap = useRef<HTMLDivElement>(null);
  const exterior = useRef<HTMLDivElement>(null);
  const doorL = useRef<HTMLDivElement>(null);
  const doorR = useRef<HTMLDivElement>(null);
  const doorLight = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const cue = useRef<HTMLDivElement>(null);
  const { images, wishes } = invitation;

  // Intro: doors → camera push → ballroom reveal → text
  useEffect(() => {
    if (!active) return;
    const reduced = prefersReducedMotion();
    const words = text.current?.querySelectorAll('[data-reveal]') ?? [];
    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set(exteriorWrap.current, { autoAlpha: 0 });
        gsap.set(words, { autoAlpha: 1 });
        gsap.set(cue.current, { autoAlpha: 1 });
        return;
      }
      gsap.set(words, { autoAlpha: 0, y: 18, filter: 'blur(6px)' });
      gsap.set(cue.current, { autoAlpha: 0 });
      gsap.set(ballroom.current, { scale: 1.55, transformOrigin: '50% 60%' });
      gsap.set(exterior.current, { transformOrigin: '50% 64.5%' });

      const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
      tl.fromTo(exterior.current, { scale: 1.08 }, { scale: 1, duration: 1.6, ease: 'power2.out' }, 0)
        .add(() => sound.sfxDoors(), 0.7)
        .to(doorL.current, { rotateY: 104, duration: 2.8 }, 0.7)
        .to(doorR.current, { rotateY: -104, duration: 2.8 }, 0.75)
        .to(doorLight.current, { opacity: 1, duration: 1.6, ease: 'power1.out' }, 0.9)
        // camera glides through the doorway
        .to(exterior.current, { scale: 6.2, duration: 2.8, ease: 'power3.in' }, 2.3)
        .to(doorLight.current, { opacity: 0, duration: 1.4 }, 3.4)
        .to(exteriorWrap.current, { autoAlpha: 0, duration: 0.9, ease: 'power1.in' }, 4.2)
        .to(ballroom.current, { scale: 1, duration: 3.6, ease: 'power2.out' }, 2.9)
        // the welcome appears
        .to(words, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.6, stagger: 0.07, ease: 'power2.out' }, 4.6)
        .to(cue.current, { autoAlpha: 1, duration: 1.2 }, 6.2);
    }, section);
    return () => ctx.revert();
  }, [active]);

  // Scroll parallax + desktop pointer parallax
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const st = { trigger: section.current, start: 'top top', end: 'bottom top', scrub: 0.6 };
      gsap.to(bg.current, { yPercent: 9, ease: 'none', scrollTrigger: st });
      gsap.to(chand.current, { yPercent: 5, ease: 'none', scrollTrigger: st });
      gsap.to(mid.current, { yPercent: 2, scale: 1.04, ease: 'none', scrollTrigger: st });
      gsap.to(fg.current, { yPercent: -10, scale: 1.12, ease: 'none', scrollTrigger: st });
      gsap.to(text.current, { y: -80, autoAlpha: 0, ease: 'none', scrollTrigger: { ...st, start: 'top+=10% top', end: '60% top' } });
    }, section);

    const fine = window.matchMedia('(pointer: fine)').matches;
    let off = () => {};
    if (fine) {
      const layers = [
        [bg.current, 8],
        [chand.current, 14],
        [mid.current, 18],
        [fg.current, 34],
      ] as const;
      const movers = layers.map(([el, d]) => ({ x: gsap.quickTo(el, 'x', { duration: 1.4, ease: 'power3.out' }), y: gsap.quickTo(el, 'y', { duration: 1.4, ease: 'power3.out' }), d }));
      const onMove = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        movers.forEach((m) => {
          m.x(-nx * m.d);
          m.y(-ny * m.d * 0.5);
        });
      };
      window.addEventListener('pointermove', onMove);
      off = () => window.removeEventListener('pointermove', onMove);
    }
    return () => {
      off();
      ctx.revert();
    };
  }, []);

  const heading = wishes.welcomeHeading.split(' ');

  return (
    <section ref={section} id="wonderland" aria-labelledby="wonderland-title" className="stage-host relative h-[100svh] min-h-[560px] overflow-hidden bg-burgundy-night">
      {/* ── the ballroom ── */}
      <Stage ref={ballroom} focusY={42}>
        <div ref={bg} className="absolute inset-0">
          <BallroomBack />
          {images.wonderlandBallroom && (
            <img src={assetUrl(images.wonderlandBallroom)} alt="" className="absolute inset-0 h-full w-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
          )}
        </div>
        <div ref={chand} className="absolute inset-0">
          <BallroomChandeliers />
        </div>
        <div ref={mid} className="absolute inset-0">
          <BallroomMid />
        </div>
        <div ref={fg} className="absolute inset-0">
          <BallroomFront />
        </div>
      </Stage>
      <GoldenParticles density={1.1} />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_40%,rgba(14,3,7,0.75)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-burgundy-night from-30% via-burgundy-night/80 to-transparent" />

      {/* ── the mansion entrance (removed after the camera passes through) ── */}
      <div ref={exteriorWrap} className="absolute inset-0 z-10" aria-hidden="true">
        <Stage ref={exterior} focusY={55}>
          <MansionExterior />
          {images.wonderlandExterior && (
            <img src={assetUrl(images.wonderlandExterior)} alt="" className="absolute inset-0 h-full w-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
          )}
          <div style={{ ...at(DOORWAY.x, DOORWAY.y, DOORWAY.w, DOORWAY.h), perspective: '900px', WebkitPerspective: '900px' }}>
            <div
              ref={doorLight}
              className="absolute inset-0 opacity-0"
              style={{ background: 'radial-gradient(ellipse at 50% 55%, rgba(255,246,220,.95) 0%, rgba(255,214,140,.75) 40%, rgba(224,160,70,.25) 75%, transparent 100%)' }}
            />
            <div ref={doorL} className="absolute inset-y-0 left-0 w-1/2 will-change-transform" style={{ transformOrigin: '0% 50%' }}>
              <DoorLeaf side="left" />
              <div className="absolute left-[8%] top-[9%] w-[84%]" style={{ aspectRatio: '160 / 190' }}>
                <DoorWreath />
              </div>
            </div>
            <div ref={doorR} className="absolute inset-y-0 right-0 w-1/2 will-change-transform" style={{ transformOrigin: '100% 50%' }}>
              <DoorLeaf side="right" />
              <div className="absolute left-[8%] top-[9%] w-[84%]" style={{ aspectRatio: '160 / 190' }}>
                <DoorWreath />
              </div>
            </div>
          </div>
        </Stage>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_55%,transparent_45%,rgba(8,2,5,0.7)_100%)]" />
      </div>

      {/* ── welcome text ── */}
      <div ref={text} className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center px-6 pb-[calc(6.5rem+env(safe-area-inset-bottom))] text-center">
        <Flourish width={180} className="mb-4 opacity-90" />
        <h2 id="wonderland-title" className="glow-text max-w-[17ch] font-display text-[clamp(1.6rem,6.6vw,3.3rem)] leading-[1.18]">
          {heading.map((w, i) => (
            <span key={i} data-reveal className="text-gold-foil shimmer inline-block whitespace-pre">
              {w}
              {i < heading.length - 1 ? ' ' : ''}
            </span>
          ))}
        </h2>
        <p className="mt-4 max-w-[34ch] sm:max-w-[46ch] font-serif text-[clamp(1.05rem,4vw,1.45rem)] leading-relaxed text-champagne/95 italic">
          {wishes.welcomeText.split('\n').map((line, i) => (
            <span key={i} data-reveal className="inline sm:block">
              {line}{' '}
            </span>
          ))}
        </p>
      </div>

      {/* ── scroll cue ── */}
      <div ref={cue} className="absolute bottom-[calc(1.2rem+env(safe-area-inset-bottom))] left-1/2 z-20 -translate-x-1/2">
        <a href="#wishes" className="flex flex-col items-center gap-2 font-serif text-xs uppercase tracking-[0.4em] text-gold-rich/90" aria-label="Scroll to continue">
          <span className="sr-only">Scroll</span>
          <span className="relative block h-11 w-[22px] rounded-full border border-gold/70">
            <span className="absolute left-1/2 top-2 block h-2 w-[3px] -translate-x-1/2 rounded-full bg-gold-rich" style={{ animation: 'scroll-cue 2.2s ease-in-out infinite' }} />
          </span>
        </a>
      </div>
    </section>
  );
}
