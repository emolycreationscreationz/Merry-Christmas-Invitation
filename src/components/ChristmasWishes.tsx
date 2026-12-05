/**
 * SCENE 03 — Heartfelt Christmas Wishes.
 * A champagne parchment held in candlelight, framed by swaying ornaments.
 */
import { useRef } from 'react';
import { invitation } from '../config/invitation';
import { useParallax, useScrollReveal } from '../hooks/useScrollReveal';
import Scene from './Scene';
import { Bauble, Bow, Candle, FairyLights, Flourish, GoldCorner, PineBranch } from './art/Decor';

function Garland() {
  return (
    <svg viewBox="0 0 1200 260" preserveAspectRatio="xMidYMin slice" className="h-full w-full" aria-hidden="true">
      <g className="anim-branch" style={{ ['--tw-dur' as string]: '10s' }}>
        <PineBranch seed={81} length={460} transform="translate(-60 10) rotate(12)" snow />
        <PineBranch seed={82} length={460} transform="translate(1260 10) scale(-1 1) rotate(12)" snow />
        <PineBranch seed={83} length={380} transform="translate(330 40) rotate(4)" density={0.8} />
        <PineBranch seed={84} length={380} transform="translate(870 40) scale(-1 1) rotate(4)" density={0.8} />
      </g>
      <FairyLights from={[-40, 30]} ctrl={[300, 140]} to={[600, 50]} count={18} seed={41} />
      <FairyLights from={[600, 50]} ctrl={[900, 140]} to={[1240, 30]} count={18} seed={42} />
      <Bow x={600} y={48} s={0.7} color="champagne" />
      <Bauble x={180} y={150} r={22} variant="burgundy" string={90} sway delay={0} />
      <Bauble x={300} y={190} r={16} variant="gold" string={110} sway delay={1.1} fluted />
      <Bauble x={450} y={150} r={13} variant="champagne" string={70} sway delay={2.2} />
      <Bauble x={750} y={150} r={13} variant="burgundy" string={70} sway delay={0.6} />
      <Bauble x={900} y={190} r={16} variant="champagne" string={110} sway delay={1.7} fluted />
      <Bauble x={1020} y={150} r={22} variant="gold" string={90} sway delay={2.6} />
    </svg>
  );
}

function CandleCluster({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 260 300" className="h-full w-full overflow-visible" style={flip ? { transform: 'scaleX(-1)' } : undefined} aria-hidden="true">
      <ellipse cx={130} cy={285} rx={120} ry={14} fill="#000" opacity={0.35} />
      <PineBranch seed={91} length={200} transform="translate(10 290) rotate(-12)" density={0.8} />
      <Candle x={70} y={280} w={26} h={170} delay={0.1} />
      <Candle x={125} y={285} w={28} h={120} delay={0.9} />
      <Candle x={178} y={282} w={24} h={80} delay={1.6} />
      <Bauble x={215} y={262} r={18} variant="gold" />
      <Bauble x={30} y={268} r={13} variant="burgundy" />
    </svg>
  );
}

export default function ChristmasWishes() {
  const ref = useRef<HTMLElement>(null);
  useScrollReveal(ref);
  useParallax(ref);
  const { wishes, event } = invitation;

  return (
    <Scene ref={ref} id="wishes" labelledBy="wishes-title" className="velvet grain overflow-hidden px-5 pb-[6svh] pt-[clamp(120px,15svh,190px)] sm:pt-[clamp(150px,18vw,230px)]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[min(34vw,260px)] min-h-[150px]" data-parallax="0.12">
        <Garland />
      </div>
      <div className="pointer-events-none absolute bottom-[4svh] left-[-4%] hidden w-[min(26vw,260px)] md:block" data-parallax="0.25" style={{ aspectRatio: '260/300' }}>
        <CandleCluster />
      </div>
      <div className="pointer-events-none absolute bottom-[4svh] right-[-4%] hidden w-[min(26vw,260px)] md:block" data-parallax="0.25" style={{ aspectRatio: '260/300' }}>
        <CandleCluster flip />
      </div>
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(224,189,120,0.16),transparent_60%)]" />

      <article className="paper relative mx-auto max-w-[680px] rounded-[4px] px-[clamp(1.5rem,7vw,4.5rem)] py-[clamp(3rem,10vw,5.5rem)] text-center shadow-[0_40px_80px_-20px_rgba(0,0,0,0.7),0_0_0_1px_rgba(201,164,92,0.4)]">
        <div className="pointer-events-none absolute inset-3 rounded-[2px] border border-gold/60" />
        <GoldCorner className="pointer-events-none absolute left-2 top-2 w-[clamp(54px,14vw,96px)]" />
        <GoldCorner className="pointer-events-none absolute right-2 top-2 w-[clamp(54px,14vw,96px)] -scale-x-100" />
        <GoldCorner className="pointer-events-none absolute bottom-2 left-2 w-[clamp(54px,14vw,96px)] -scale-y-100" />
        <GoldCorner className="pointer-events-none absolute bottom-2 right-2 w-[clamp(54px,14vw,96px)] -scale-100" />

        <p data-reveal className="font-serif text-[0.8rem] font-semibold uppercase tracking-[0.42em] text-burgundy/75">
          {event.title}
        </p>
        <h2 id="wishes-title" data-reveal className="mt-4 font-script text-[clamp(3rem,13vw,5.4rem)] leading-[1.05] text-burgundy">
          {wishes.greetingsHeading}
        </h2>
        <div data-reveal className="my-6 flex justify-center">
          <Flourish width={200} />
        </div>
        {wishes.greetings.map((para, i) => (
          <p key={i} data-reveal data-reveal-delay={i + 1} className="mx-auto mt-6 max-w-[38ch] font-serif text-[clamp(1.15rem,4.4vw,1.42rem)] leading-[1.75] text-burgundy-deep/90 text-emboss">
            {para.split('\n').map((line, j) => (
              <span key={j} className="sm:block">
                {line}{' '}
              </span>
            ))}
          </p>
        ))}
        <p data-reveal data-reveal-delay={3} className="mt-10 font-script text-[clamp(1.9rem,7vw,2.6rem)] text-burgundy/85">
          Merry Christmas
        </p>
      </article>

      {/* candles shown beneath the card on phones */}
      <div className="pointer-events-none mx-auto -mt-6 flex w-[min(84vw,380px)] justify-between md:hidden" aria-hidden="true">
        <div className="w-[42%]" style={{ aspectRatio: '260/300' }}>
          <CandleCluster />
        </div>
        <div className="w-[42%]" style={{ aspectRatio: '260/300' }}>
          <CandleCluster flip />
        </div>
      </div>
    </Scene>
  );
}
