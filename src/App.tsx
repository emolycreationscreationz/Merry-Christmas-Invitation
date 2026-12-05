import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { invitation } from './config/invitation';
import { preloadImages } from './utils/assets';
import SvgDefs from './components/art/SvgDefs';
import Snowfall from './components/Snowfall';
import { GoldenBurstLayer } from './components/GoldenParticles';
import EnvelopeOpening from './components/EnvelopeOpening';
import ChristmasWonderland from './components/ChristmasWonderland';
import MusicController from './components/MusicController';
import { SceneSeam } from './components/SceneTransition';

// Later scenes are split into their own chunks and fetched while the guest is
// still looking at the envelope, so the first paint stays light.
const loadWishes = () => import('./components/ChristmasWishes');
const loadInvitation = () => import('./components/MainInvitation');
const loadRsvp = () => import('./components/RSVPForm');
const loadDress = () => import('./components/DressCode');
const loadFinale = () => import('./components/GrandFinale');
const ChristmasWishes = lazy(loadWishes);
const MainInvitation = lazy(loadInvitation);
const RSVPForm = lazy(loadRsvp);
const DressCode = lazy(loadDress);
const GrandFinale = lazy(loadFinale);

type Phase = 'envelope' | 'experience';
type Light = 'off' | 'on' | 'instant';

const NIGHT = '#1e060d';
const DEEP = '#360b18';

function ScenePlaceholder() {
  return <div className="min-h-[100svh] bg-burgundy-night" aria-hidden="true" />;
}

export default function App() {
  const [phase, setPhase] = useState<Phase>('envelope');
  const [cycle, setCycle] = useState(0);
  const [interacted, setInteracted] = useState(false);
  const [light, setLight] = useState<Light>('off');
  const mainRef = useRef<HTMLElement>(null);

  // Lock scrolling while the envelope is on screen.
  useEffect(() => {
    document.body.classList.toggle('is-locked', phase === 'envelope');
    if (phase === 'experience') requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [phase]);

  // Warm caches: lazy scenes + wonderland imagery, during the envelope scene.
  useEffect(() => {
    const t = window.setTimeout(() => {
      void Promise.all([loadWishes(), loadInvitation(), loadRsvp(), loadDress(), loadFinale()]);
      const im = invitation.images;
      preloadImages([im.wonderlandExterior, im.wonderlandBallroom]);
      preloadImages([im.invitationBackground, im.rsvpBackground, im.dressCodeBackground, im.finaleRoom]);
    }, 300);
    return () => window.clearTimeout(t);
  }, []);

  // Keep ScrollTrigger measurements right as lazy scenes and fonts arrive.
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    let id = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(id);
      id = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    ro.observe(el);
    void document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      ro.disconnect();
      window.clearTimeout(id);
    };
  }, []);

  const onOpened = useCallback(() => {
    // The envelope ends on full golden light; hold it, swap scenes, then fade it away.
    setLight('instant');
    setPhase('experience');
    window.scrollTo(0, 0);
    requestAnimationFrame(() => requestAnimationFrame(() => setLight('off')));
  }, []);

  const onRelive = useCallback(() => {
    setLight('on');
    window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      setCycle((c) => c + 1);
      setPhase('envelope');
      requestAnimationFrame(() => requestAnimationFrame(() => setLight('off')));
    }, 1300);
  }, []);

  const lightStyle = {
    opacity: light === 'off' ? 0 : 1,
    transition: light === 'instant' ? 'none' : `opacity ${light === 'on' ? 1.2 : 1.8}s ease`,
  };

  return (
    <>
      <SvgDefs />
      <a href="#invitation" className="sr-only-focusable fixed left-3 top-3 z-[100] rounded-full bg-champagne px-4 py-2 font-serif text-burgundy">
        Skip to event details
      </a>

      {phase === 'envelope' && <EnvelopeOpening key={cycle} onOpened={onOpened} onFirstInteraction={() => setInteracted(true)} />}

      <main ref={mainRef} inert={phase === 'envelope'} aria-hidden={phase === 'envelope' ? true : undefined}>
        <ChristmasWonderland key={`w${cycle}`} active={phase === 'experience'} />
        <SceneSeam from={NIGHT} to={DEEP} height="16svh" />
        <Suspense fallback={<ScenePlaceholder />}>
          <ChristmasWishes />
          <SceneSeam from={DEEP} to={DEEP} height="10svh" />
          <MainInvitation />
          <SceneSeam from={DEEP} to={DEEP} height="10svh" />
          <RSVPForm />
          <SceneSeam from={DEEP} to={NIGHT} height="14svh" />
          <DressCode />
          <SceneSeam from={NIGHT} to={NIGHT} height="8svh" sparkle={false} />
          <GrandFinale onRelive={onRelive} />
        </Suspense>
      </main>

      <Snowfall className="z-[55]" />
      <GoldenBurstLayer />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[80]"
        style={{ ...lightStyle, background: 'radial-gradient(circle at 50% 50%, #fff8e6 0%, #f3dfae 35%, #e0bd78 70%, #c9a45c 100%)' }}
      />
      <MusicController visible={interacted} />
    </>
  );
}
