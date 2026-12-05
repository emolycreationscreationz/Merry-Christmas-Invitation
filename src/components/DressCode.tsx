/**
 * SCENE 06 — Christmas Dress Code.
 * An editorial mood board: velvet, satin and silk swatches pinned beside
 * gold line-art inspiration for gowns, suits and accessories.
 */
import { useRef, type CSSProperties } from 'react';
import { invitation } from '../config/invitation';
import { assetUrl } from '../utils/assets';
import { useParallax, useScrollReveal } from '../hooks/useScrollReveal';
import Scene from './Scene';
import { Flourish, PineBranch, Bauble } from './art/Decor';

const MATERIAL_STYLES: Record<string, CSSProperties> = {
  Velvet: {
    backgroundColor: '#650D24',
    backgroundImage:
      'radial-gradient(120% 70% at 30% 20%, rgba(255,140,170,.28), transparent 55%), radial-gradient(90% 60% at 80% 90%, rgba(0,0,0,.55), transparent 60%), linear-gradient(160deg, rgba(255,255,255,.06) 0%, transparent 40%, rgba(0,0,0,.35) 100%), linear-gradient(115deg, #4a0919, #7a1631 35%, #540b1f 60%, #81203a 80%, #4a0919)',
    backgroundSize: '100% 100%, 100% 100%, 100% 100%, 220% 220%',
  },
  Satin: {
    backgroundColor: '#C9A45C',
    backgroundImage:
      'linear-gradient(105deg, #9b7637 0%, #e9cd8f 14%, #fff2cf 20%, #c9a45c 30%, #a8823f 42%, #f1d79e 55%, #fff6dc 60%, #c9a45c 70%, #9a7434 85%, #dcbc7a 100%)',
    backgroundSize: '260% 260%',
  },
  Silk: {
    backgroundColor: '#F3E5CB',
    backgroundImage:
      'linear-gradient(170deg, rgba(255,255,255,.7) 0%, transparent 30%), linear-gradient(100deg, #e6d2ab 0%, #fbf3e3 18%, #efdfc1 32%, #fffaf0 46%, #e8d6b3 62%, #fbf1df 78%, #e2cca2 100%)',
    backgroundSize: '100% 100%, 240% 240%',
  },
};

function Swatch({ name, hex, material, index }: { name: string; hex: string; material: string; index: number }) {
  const tilt = [-4, 3, -2][index % 3];
  const dark = material !== 'Silk';
  return (
    <figure
      data-reveal
      data-reveal-delay={index}
      className="relative"
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      <div data-parallax={[0.1, 0.22, 0.14][index % 3]} className="relative">
        <div
          className="grain relative aspect-[4/5] w-full overflow-hidden rounded-[3px] shadow-[0_30px_50px_-18px_rgba(0,0,0,0.75),0_4px_10px_rgba(0,0,0,0.35)]"
          style={{ ...MATERIAL_STYLES[material], animation: `fabric-wave ${14 + index * 3}s ease-in-out infinite` }}
        >
          {/* soft drape folds */}
          <svg viewBox="0 0 100 125" preserveAspectRatio="none" className="absolute inset-0 h-full w-full mix-blend-soft-light" aria-hidden="true">
            <path d="M0 0 C20 30 10 70 25 125 L40 125 C28 70 35 30 22 0Z" fill="#fff" opacity=".35" />
            <path d="M55 0 C65 40 58 80 70 125 L80 125 C70 80 75 40 66 0Z" fill="#000" opacity=".28" />
            <path d="M80 0 C92 30 86 80 100 110 L100 0Z" fill="#fff" opacity=".22" />
          </svg>
          {/* pinked fabric edge */}
          <div className="absolute inset-x-0 bottom-0 h-3 bg-[length:12px_12px] bg-repeat-x" style={{ backgroundImage: 'linear-gradient(135deg, transparent 50%, #360B18 50%), linear-gradient(225deg, transparent 50%, #360B18 50%)', backgroundPosition: '0 100%, 6px 100%' }} />
        </div>
        {/* gold pin */}
        <span aria-hidden="true" className="absolute left-1/2 top-[-8px] h-4 w-4 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff4d0,#c9a45c_55%,#7a5520)] shadow-[0_3px_5px_rgba(0,0,0,0.5)]" />
        {/* tag */}
        <figcaption className={`paper absolute -bottom-6 left-1/2 w-[94%] -translate-x-1/2 rounded-[2px] px-3 py-2.5 text-center shadow-[0_10px_20px_-8px_rgba(0,0,0,0.6)] ${dark ? '' : ''}`}>
          <span className="block font-display text-[clamp(0.6rem,2.7vw,1.1rem)] font-bold tracking-[0.04em] text-burgundy sm:tracking-[0.12em]">{name.toUpperCase()}</span>
          <span className="block font-serif text-[clamp(0.78rem,3vw,0.95rem)] italic leading-snug text-burgundy-deep/80">{material}</span>
          <span className="block font-serif text-[clamp(0.72rem,2.8vw,0.9rem)] tracking-wide text-burgundy-deep/70">{hex.toUpperCase()}</span>
        </figcaption>
      </div>
    </figure>
  );
}

const line = { fill: 'none', stroke: 'url(#g-gold)', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

function Gown() {
  return (
    <svg viewBox="0 0 120 220" className="h-full w-full" aria-hidden="true">
      <g {...line}>
        <circle cx="60" cy="22" r="10" />
        <path d="M60 32 V40" />
        <path d="M46 46 Q60 40 74 46 L70 78 Q60 84 50 78 Z" />
        <path d="M46 46 Q40 60 36 74 M74 46 Q80 60 84 74" />
        <path d="M50 78 Q38 140 18 208 Q60 216 102 208 Q82 140 70 78" />
        <path d="M58 84 Q52 150 40 210 M64 84 Q72 150 84 209" opacity=".55" />
        <path d="M50 78 Q60 74 70 78" />
      </g>
    </svg>
  );
}

function Suit() {
  return (
    <svg viewBox="0 0 120 220" className="h-full w-full" aria-hidden="true">
      <g {...line}>
        <circle cx="60" cy="22" r="10" />
        <path d="M60 32 V38" />
        <path d="M38 46 Q60 38 82 46 L86 120 L70 122 L60 70 L50 122 L34 120 Z" />
        <path d="M50 44 L60 70 L70 44" />
        <path d="M54 40 L60 46 L66 40 L60 43 Z" />
        <path d="M38 46 L30 118 M82 46 L90 118" />
        <path d="M48 122 L44 210 L58 210 L60 130 L62 210 L76 210 L72 122" />
        <circle cx="60" cy="88" r="1.4" />
        <circle cx="60" cy="100" r="1.4" />
        <path d="M72 58 l6 -2" />
      </g>
    </svg>
  );
}

function Accessories() {
  return (
    <svg viewBox="0 0 160 220" className="h-full w-full" aria-hidden="true">
      <g {...line}>
        {/* bow tie */}
        <path d="M80 40 L52 26 L52 54 Z M80 40 L108 26 L108 54 Z" />
        <rect x="74" y="34" width="12" height="12" rx="2" />
        {/* clutch */}
        <path d="M34 100 H126 V150 Q126 156 120 156 H40 Q34 156 34 150 Z" />
        <path d="M34 100 L80 128 L126 100" />
        <circle cx="80" cy="128" r="4" />
        {/* drop earrings */}
        <path d="M50 176 V186" />
        <path d="M50 186 L44 198 L50 212 L56 198 Z" />
        <path d="M110 176 V186" />
        <path d="M110 186 L104 198 L110 212 L116 198 Z" />
        {/* pocket square sparkle */}
        <path d="M80 66 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" opacity=".7" />
      </g>
    </svg>
  );
}

export default function DressCode() {
  const ref = useRef<HTMLElement>(null);
  useScrollReveal(ref);
  useParallax(ref);
  const { dressCode, images } = invitation;

  return (
    <Scene ref={ref} id="dress-code" labelledBy="dress-title" className="overflow-hidden bg-burgundy-night px-5 pb-[18svh] pt-[16svh]">
      {images.dressCodeBackground && <img src={assetUrl(images.dressCodeBackground)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-35" onError={(e) => (e.currentTarget.style.display = 'none')} />}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(101,13,36,0.6),transparent_70%)]" />
      <svg viewBox="0 0 600 220" className="pointer-events-none absolute -left-24 top-10 w-[min(70vw,520px)] opacity-80" aria-hidden="true">
        <g className="anim-branch">
          <PineBranch seed={141} length={460} transform="translate(0 80) rotate(8)" snow />
        </g>
        <Bauble x={330} y={140} r={18} variant="gold" />
      </svg>

      <div className="relative mx-auto max-w-[1100px] text-center">
        <p data-reveal className="font-serif text-[0.8rem] font-semibold uppercase tracking-[0.45em] text-gold-rich/85">
          The Dress Code
        </p>
        <h2 id="dress-title" data-reveal className="glow-text mx-auto mt-4 max-w-[18ch] font-display text-[clamp(1.8rem,7.4vw,3.4rem)] leading-[1.15] text-gold-foil shimmer">
          {dressCode.heading}
        </h2>
        <div data-reveal className="my-6 flex justify-center">
          <Flourish width={200} />
        </div>
        <p data-reveal className="font-script text-[clamp(2.4rem,10vw,3.8rem)] leading-tight text-champagne">
          {dressCode.name}
        </p>

        {/* mood board */}
        <div className="mx-auto mt-14 grid max-w-[920px] grid-cols-3 gap-[clamp(0.8rem,4vw,3rem)] px-1">
          {dressCode.swatches.map((s, i) => (
            <div key={s.name} className={i === 1 ? 'mt-[clamp(1.5rem,7vw,4rem)]' : ''}>
              <Swatch {...s} index={i} />
            </div>
          ))}
        </div>

        <div className="mx-auto mt-24 grid max-w-[760px] grid-cols-3 items-end gap-[clamp(0.6rem,4vw,2.5rem)]">
          {(
            [
              ['Evening Gowns', <Gown key="g" />],
              ['Formal Suits', <Suit key="s" />],
              ['Festive Accents', <Accessories key="a" />],
            ] as const
          ).map(([label, art], i) => (
            <figure key={label} data-reveal data-reveal-delay={i} className="flex flex-col items-center">
              <div className="h-[clamp(120px,32vw,210px)] w-full" data-parallax={0.08 * (i + 1)}>
                {art}
              </div>
              <figcaption className="mt-3 font-serif text-[clamp(0.72rem,2.9vw,0.95rem)] font-semibold uppercase tracking-[0.24em] text-gold-rich/90">{label}</figcaption>
            </figure>
          ))}
        </div>

        <p data-reveal className="mx-auto mt-14 max-w-[36ch] font-serif text-[clamp(1.15rem,4.4vw,1.45rem)] leading-relaxed italic text-champagne/90">
          {dressCode.description.split('\n').map((l, i) => (
            <span key={i} className="sm:block">
              {l}{' '}
            </span>
          ))}
        </p>
      </div>
    </Scene>
  );
}
