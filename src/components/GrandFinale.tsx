/**
 * SCENE 07 — The Magical Grand Finale.
 * A sticky (not hijacked) cinematic beat: as the guest keeps scrolling at
 * their own pace, the camera pulls back to reveal the whole festive room and
 * the closing words appear in two gentle beats.
 */
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { invitation } from '../config/invitation';
import { assetUrl } from '../utils/assets';
import { prefersReducedMotion } from '../hooks/useReducedMotion';
import Scene from './Scene';
import { Stage } from './art/Stage';
import { FinaleRoom } from './art/Scenes';
import GoldenParticles from './GoldenParticles';
import { Flourish } from './art/Decor';

gsap.registerPlugin(ScrollTrigger);

const lines = (s: string) => s.split('\n');

export default function GrandFinale({ onRelive }: { onRelive: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const camera = useRef<HTMLDivElement>(null);
  const beat1 = useRef<HTMLDivElement>(null);
  const beat2 = useRef<HTMLDivElement>(null);
  const [cinematic, setCinematic] = useState(false);
  const { wishes, images } = invitation;

  useEffect(() => {
    if (prefersReducedMotion()) return;
    setCinematic(true);
  }, []);

  useEffect(() => {
    if (!cinematic) return;
    const ctx = gsap.context(() => {
      const b1 = beat1.current!.querySelectorAll('[data-line]');
      const b2 = beat2.current!.querySelectorAll('[data-line]');
      gsap.set(camera.current, { scale: 1.75, transformOrigin: '50% 42%' });
      gsap.set([...b1, ...b2], { autoAlpha: 0, y: 24, filter: 'blur(6px)' });
      const tl = gsap.timeline({
        defaults: { ease: 'power1.inOut' },
        scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom bottom', scrub: 0.9 },
      });
      tl.to(camera.current, { scale: 1, duration: 10, ease: 'power1.out' }, 0)
        .to(b1, { autoAlpha: 1, y: 0, filter: 'blur(0px)', stagger: 0.6, duration: 1.6 }, 1)
        .to(b1, { autoAlpha: 0, y: -30, filter: 'blur(4px)', stagger: 0.2, duration: 1.2 }, 5.2)
        .to(b2, { autoAlpha: 1, y: 0, filter: 'blur(0px)', stagger: 0.55, duration: 1.4 }, 6.4)
        .to({}, { duration: 1.2 });
    }, ref);
    return () => ctx.revert();
  }, [cinematic]);

  return (
    <Scene ref={ref} id="finale" labelledBy="finale-title" className={`bg-burgundy-night ${cinematic ? 'h-[340svh]' : ''}`}>
      <div ref={pin} className={`stage-host ${cinematic ? 'sticky top-0 h-[100svh]' : 'relative min-h-[100svh]'} overflow-hidden`}>
        <Stage ref={camera} focusY={45}>
          <FinaleRoom />
          {images.finaleRoom && <img src={assetUrl(images.finaleRoom)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />}
        </Stage>
        <GoldenParticles density={1.3} />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(30,6,13,0.35)_0%,rgba(30,6,13,0.78)_70%,rgba(14,3,7,0.95)_100%)]" />

        <div className={`relative z-10 flex h-full flex-col items-center justify-center px-6 text-center ${cinematic ? '' : 'gap-16 py-[14svh]'}`}>
          <div ref={beat1} className={cinematic ? 'absolute inset-x-6 top-1/2 -translate-y-1/2' : ''}>
            <h2 id="finale-title" className="glow-text mx-auto max-w-[20ch] font-display text-[clamp(1.55rem,6.4vw,3.1rem)] leading-[1.25]">
              {lines(wishes.finaleHeading).map((l, i) => (
                <span key={i} data-line className="text-gold-foil shimmer block">
                  {l}
                </span>
              ))}
            </h2>
            <div data-line className="my-7 flex justify-center">
              <Flourish width={200} />
            </div>
            <p data-line className="mx-auto max-w-[36ch] font-serif text-[clamp(1.15rem,4.4vw,1.5rem)] leading-relaxed italic text-champagne/95">
              {wishes.finaleText.replace('\n', ' ')}
            </p>
          </div>

          <div ref={beat2} className={cinematic ? 'absolute inset-x-6 top-1/2 -translate-y-1/2' : ''}>
            <p data-line className="glow-text font-script text-[clamp(2.8rem,12vw,5rem)] leading-[1.1] text-gold-rich">
              {wishes.finaleSignOff}
            </p>
            <p data-line className="mt-6 font-display text-[clamp(1.35rem,5.6vw,2.4rem)] leading-[1.3] text-gold-foil shimmer">
              {lines(wishes.finaleGreeting).map((l, i) => (
                <span key={i} className="block">
                  {l}
                </span>
              ))}
            </p>
            <div data-line className="my-6 flex justify-center">
              <Flourish width={170} />
            </div>
            <p data-line className="font-script text-[clamp(1.8rem,7.4vw,2.6rem)] leading-tight text-champagne">
              {lines(wishes.finaleSignature).map((l, i) => (
                <span key={i} className="block">
                  {l}
                </span>
              ))}
            </p>
            <div data-line className="mt-9">
              <button type="button" className="btn-gold" onClick={onRelive}>
                <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                  <path d="M12 3 l1.8 5.5 H19.5 l-4.6 3.4 1.8 5.5 L12 14 l-4.7 3.4 1.8-5.5 L4.5 8.5 h5.7z" fill="currentColor" />
                </svg>
                Relive the Christmas Magic
              </button>
            </div>
          </div>
        </div>
      </div>
    </Scene>
  );
}
