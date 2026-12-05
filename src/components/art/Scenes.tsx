/**
 * Illustrated environments drawn on the shared 1200 × 1000 stage.
 * Critical content is kept inside x 370–830 so portrait phones see the heart
 * of every composition; wider screens reveal the full architecture.
 */
import { memo, useMemo } from 'react';
import { rng } from '../../utils/random';
import { Bauble, Bow, Candle, Chandelier, ChristmasTree, FairyLights, Fireplace, Gift, PineBranch, Wreath, star } from './Decor';
import { StageSvg } from './Stage';

/* Door opening geometry (stage units) — shared with the HTML doors. */
export const DOORWAY = { x: 480, y: 410, w: 240, h: 470 };

/* ── Small helpers ────────────────────────────────────────────────────── */

const SnowyPine = memo(function SnowyPine({ x, y, h, seed }: { x: number; y: number; h: number; seed: number }) {
  const tiers = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: 6 }, (_, i) => {
      const top = (i / 6) * h * 0.85;
      const bot = top + h * 0.3;
      const hw = ((bot / h) * h * 0.36) * (0.95 + r() * 0.1);
      const sw = hw * (0.75 + r() * 0.2);
      return { top, bot, hw, sw };
    });
  }, [h, seed]);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-h * 0.03} y={h * 0.95} width={h * 0.06} height={h * 0.07} fill="#24110a" />
      {tiers.map((t, i) => (
        <g key={i}>
          <path d={`M0 ${t.top} L${-t.hw} ${t.bot} Q0 ${t.bot - h * 0.04} ${t.hw} ${t.bot}Z`} fill="url(#g-pine)" />
          <path
            d={`M0 ${t.top + 2} L${-t.sw} ${t.bot - h * 0.05} Q${-t.sw * 0.5} ${t.bot - h * 0.07} 0 ${t.bot - h * 0.09} Q${t.sw * 0.5} ${t.bot - h * 0.07} ${t.sw} ${t.bot - h * 0.06}Z`}
            fill="#f6efe3"
            opacity={0.9 - i * 0.05}
          />
        </g>
      ))}
    </g>
  );
});

function ArchWindow({ x, y, w, h, snow = false }: { x: number; y: number; w: number; h: number; snow?: boolean }) {
  const r = w / 2;
  const d = `M${x} ${y + h} V${y + r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h}Z`;
  return (
    <g>
      <path d={d} fill={snow ? 'url(#g-night)' : '#ffcf7a'} opacity={snow ? 1 : 0.92} />
      {!snow && <path d={d} fill="url(#g-glow-soft)" />}
      <path d={d} fill="none" stroke="url(#g-gold)" strokeWidth={5} />
      <path d={`M${x + r} ${y} V${y + h} M${x} ${y + r + (h - r) / 2} H${x + w}`} stroke={snow ? '#c9a45c' : '#7a3a1a'} strokeWidth={3} opacity={0.8} />
      <path d={`M${x + r} ${y + r} L${x + r * 0.3} ${y + r * 0.3} M${x + r} ${y + r} L${x + r * 1.7} ${y + r * 0.3}`} stroke={snow ? '#c9a45c' : '#7a3a1a'} strokeWidth={2} opacity={0.6} />
    </g>
  );
}

function Lantern({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={40} r={110} fill="url(#g-glow-soft)" className="anim-glow" />
      <path d="M-4 -30 Q-30 -30 -30 -6" stroke="url(#g-gold)" strokeWidth={4} fill="none" />
      <path d="M-14 0 L14 0 L20 10 L-20 10Z" fill="url(#g-gold)" />
      <rect x={-17} y={10} width={34} height={58} fill="#ffd98a" opacity={0.95} />
      <rect x={-17} y={10} width={34} height={58} fill="url(#g-glow)" />
      <path d="M-17 10 V68 M17 10 V68 M0 10 V68" stroke="url(#g-gold)" strokeWidth={3} />
      <Candle x={0} y={62} w={8} h={20} />
      <path d="M-22 68 L22 68 L14 80 L-14 80Z" fill="url(#g-gold)" />
      <path d="M-10 0 L0 -12 L10 0Z" fill="url(#g-gold)" />
      <circle cx={0} cy={-15} r={4} fill="url(#g-gold)" />
    </g>
  );
}

function Stars({ seed = 4, count = 70, maxY = 320 }: { seed?: number; count?: number; maxY?: number }) {
  const stars = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, () => ({ x: r() * 1200, y: r() * maxY, s: 0.6 + r() * 1.6, d: (r() * 5).toFixed(2) }));
  }, [seed, count, maxY]);
  return (
    <g>
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#fff6e8" className="anim-twinkle" style={{ ['--tw-delay' as string]: `${s.d}s`, ['--tw-dur' as string]: '4s' }} />
      ))}
    </g>
  );
}

/* ── Scene 02a · Mansion exterior at night ───────────────────────────── */

export const MansionExterior = memo(function MansionExterior() {
  const { x: dx, y: dy, w: dw, h: dh } = DOORWAY;
  const arcR = dw / 2;
  // wall with the doorway cut out (even-odd)
  const wall = `M-200 190 H1400 V880 H-200Z M${dx} ${dy} H${dx + dw} V${dy + dh} H${dx}Z`;
  return (
    <StageSvg>
      {/* sky only above the roofline so the doorway stays see-through */}
      <rect x={-200} y={-100} width={1600} height={420} fill="url(#g-night)" />
      <Stars />
      <circle cx={980} cy={90} r={120} fill="url(#g-glow-soft)" opacity={0.5} />
      <circle cx={980} cy={90} r={26} fill="#fff6e8" opacity={0.9} />

      {/* wings */}
      <path d="M-200 250 H330 V880 H-200Z M870 250 H1400 V880 H870Z" fill="#2b0912" />
      <path d="M-200 240 H330 V256 H-200Z M870 240 H1400 V256 H870Z" fill="url(#g-gold)" opacity={0.7} />
      <ArchWindow x={70} y={430} w={120} h={260} />
      <ArchWindow x={1010} y={430} w={120} h={260} />
      <ArchWindow x={200} y={470} w={90} h={210} />
      <ArchWindow x={910} y={470} w={90} h={210} />

      {/* central pavilion */}
      <path d={wall} fill="url(#g-stone)" fillRule="evenodd" />
      <path d={`M330 190 H870 V880 H330Z M${dx} ${dy} H${dx + dw} V${dy + dh} H${dx}Z`} fill="#3d1220" fillRule="evenodd" />
      {/* rustication lines */}
      <g stroke="#1e060d" strokeOpacity={0.5} strokeWidth={2}>
        {[330, 400, 470, 540, 610, 680, 750, 820].map((yy) => (
          <path key={yy} d={`M330 ${yy} H${dx - 30} M${dx + dw + 30} ${yy} H870`} />
        ))}
      </g>
      {/* pediment */}
      <path d="M300 200 L600 70 L900 200Z" fill="#43142a" stroke="url(#g-gold)" strokeWidth={6} />
      <path d="M350 188 L600 92 L850 188Z" fill="none" stroke="url(#g-gold)" strokeWidth={2} opacity={0.7} />
      <Wreath x={600} y={152} r={30} seed={31} />
      <rect x={290} y={196} width={620} height={18} fill="url(#g-gold)" />
      <rect x={300} y={214} width={600} height={8} fill="#1e060d" opacity={0.6} />
      {/* pilasters */}
      {[350, 420, 780, 850].map((px) => (
        <g key={px}>
          <rect x={px - 16} y={222} width={32} height={658} fill="#4a1628" />
          <rect x={px - 16} y={222} width={6} height={658} fill="#fff" opacity={0.05} />
          <rect x={px - 22} y={222} width={44} height={20} fill="url(#g-gold)" />
          <rect x={px - 22} y={860} width={44} height={20} fill="url(#g-gold)" />
        </g>
      ))}

      {/* fanlight (transom) above the doors */}
      <path d={`M${dx} ${dy} V${dy - 10} A${arcR} ${arcR} 0 0 1 ${dx + dw} ${dy - 10} V${dy}Z`} fill="#ffd27d" />
      <path d={`M${dx} ${dy} V${dy - 10} A${arcR} ${arcR} 0 0 1 ${dx + dw} ${dy - 10} V${dy}Z`} fill="url(#g-glow)" />
      <g stroke="url(#g-gold)" strokeWidth={3}>
        {[-60, -30, 0, 30, 60].map((a) => (
          <line key={a} x1={600} y1={dy - 4} x2={600 + Math.sin((a * Math.PI) / 180) * arcR} y2={dy - 4 - Math.cos((a * Math.PI) / 180) * arcR} />
        ))}
      </g>
      <path d={`M${dx - 22} ${dy + dh} V${dy - 10} A${arcR + 22} ${arcR + 22} 0 0 1 ${dx + dw + 22} ${dy - 10} V${dy + dh}`} fill="none" stroke="url(#g-gold)" strokeWidth={10} />
      <path d={`M${dx - 8} ${dy + dh} V${dy - 10} A${arcR + 8} ${arcR + 8} 0 0 1 ${dx + dw + 8} ${dy - 10} V${dy + dh}`} fill="none" stroke="#2a0811" strokeWidth={5} />
      <rect x={dx - 4} y={dy - 6} width={dw + 8} height={10} fill="url(#g-gold)" />
      <path d={`M${600 - 10} ${dy - arcR - 40} l10 -16 l10 16 l-10 16z`} fill="url(#g-gold)" />

      {/* garland swag over the doorway */}
      <g className="anim-branch">
        <PineBranch seed={41} length={190} transform={`translate(${dx - 60} ${dy - 110}) rotate(28)`} />
        <PineBranch seed={42} length={190} transform={`translate(${dx + dw + 60} ${dy - 110}) scale(-1 1) rotate(28)`} />
      </g>
      <FairyLights from={[dx - 60, dy - 110]} ctrl={[600, dy + 20]} to={[dx + dw + 60, dy - 110]} count={16} seed={9} />
      <Bow x={dx - 56} y={dy - 112} s={0.5} color="burgundy" />
      <Bow x={dx + dw + 56} y={dy - 112} s={0.5} color="burgundy" />

      {/* lanterns */}
      <Lantern x={443} y={520} s={0.9} />
      <Lantern x={757} y={520} s={0.9} />

      {/* steps with fresh snow */}
      <path d="M380 880 H820 V910 H380Z" fill="#2c0a13" />
      <path d="M340 910 H860 V945 H340Z" fill="#250810" />
      <path d="M290 945 H910 V1000 H290Z" fill="#1f060d" />
      <path d="M380 880 Q600 872 820 880 V886 Q600 880 380 886Z M340 910 Q600 903 860 910 V915 Q600 910 340 915Z M290 945 Q600 937 910 945 V951 Q600 945 290 951Z" fill="#f6efe3" opacity={0.85} />
      {/* snowy ground */}
      <path d="M-200 900 Q100 880 290 930 V1000 H-200Z M910 930 Q1100 880 1400 900 V1000 H910Z" fill="#efe6d8" />
      <path d="M-200 900 Q100 880 290 930 V1000 H-200Z M910 930 Q1100 880 1400 900 V1000 H910Z" fill="url(#g-night)" opacity={0.35} />

      {/* planters & trees */}
      <SnowyPine x={330} y={560} h={340} seed={5} />
      <SnowyPine x={870} y={560} h={340} seed={6} />
      <rect x={300} y={890} width={60} height={50} fill="url(#g-gold-v)" opacity={0.8} />
      <rect x={840} y={890} width={60} height={50} fill="url(#g-gold-v)" opacity={0.8} />
      <FairyLights from={[275, 650]} ctrl={[330, 760]} to={[390, 690]} count={8} seed={12} wire={false} />
      <FairyLights from={[275, 790]} ctrl={[330, 870]} to={[400, 820]} count={9} seed={13} wire={false} />
      <FairyLights from={[815, 650]} ctrl={[870, 760]} to={[925, 690]} count={8} seed={14} wire={false} />
      <FairyLights from={[805, 790]} ctrl={[870, 870]} to={[935, 820]} count={9} seed={15} wire={false} />
      <SnowyPine x={140} y={520} h={420} seed={7} />
      <SnowyPine x={1060} y={520} h={420} seed={8} />
      <SnowyPine x={-30} y={470} h={480} seed={9} />
      <SnowyPine x={1230} y={470} h={480} seed={10} />
    </StageSvg>
  );
});

/* Door leaf artwork (HTML-positioned so it can swing in true 3D). */
export function DoorLeaf({ side }: { side: 'left' | 'right' }) {
  const handleX = side === 'left' ? 104 : 16;
  return (
    <svg viewBox="0 0 120 470" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
      <rect width={120} height={470} fill="url(#g-wood)" />
      <rect x={0} y={0} width={120} height={470} fill="none" stroke="#1a0409" strokeWidth={3} />
      {[
        [14, 18, 92, 120],
        [14, 152, 92, 150],
        [14, 316, 92, 136],
      ].map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} fill="#4c1022" stroke="url(#g-gold)" strokeWidth={2.4} />
          <rect x={x + 7} y={y + 7} width={w - 14} height={h - 14} fill="none" stroke="#c9a45c" strokeOpacity={0.45} strokeWidth={1} />
        </g>
      ))}
      <rect x={side === 'left' ? 117 : 0} y={0} width={3} height={470} fill="#000" opacity={0.5} />
      <rect x={handleX - 5} y={210} width={10} height={60} rx={5} fill="url(#g-gold)" />
      <circle cx={handleX} cy={282} r={4} fill="url(#g-gold)" />
    </svg>
  );
}

export function DoorWreath() {
  return (
    <svg viewBox="-80 -80 160 190" className="h-full w-full overflow-visible" aria-hidden="true">
      <line x1={0} y1={-80} x2={0} y2={-58} stroke="#c9a45c" strokeWidth={3} />
      <Wreath x={0} y={0} r={52} seed={17} />
    </svg>
  );
}

/* ── Scene 02b · The ballroom (three parallax layers) ────────────────── */

export const BallroomBack = memo(function BallroomBack() {
  return (
    <StageSvg>
      <rect x={-200} y={-100} width={1600} height={1200} fill="#2a0812" />
      {/* damask wall */}
      <rect x={-200} y={60} width={1600} height={740} fill="url(#damask)" />
      <rect x={-200} y={60} width={1600} height={740} fill="url(#g-vignette)" opacity={0.6} />
      {/* coffered ceiling */}
      <path d="M-200 -100 H1400 V70 H-200Z" fill="#1e060d" />
      <rect x={-200} y={56} width={1600} height={14} fill="url(#g-gold)" />
      <g stroke="#c9a45c" strokeOpacity={0.35} strokeWidth={2} fill="none">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect key={i} x={-120 + i * 190} y={-60} width={160} height={100} />
        ))}
      </g>

      {/* tall windows with snow outside */}
      {[40, 1010].map((wx) => (
        <g key={wx}>
          <ArchWindow x={wx} y={170} w={150} h={460} snow />
          <path d={`M${wx - 30} 150 Q${wx + 20} 400 ${wx + 10} 660 L${wx - 40} 660Z`} fill="url(#g-burgundy-v)" />
          <path d={`M${wx + 180} 150 Q${wx + 130} 400 ${wx + 140} 660 L${wx + 190} 660Z`} fill="url(#g-burgundy-v)" />
          <path d={`M${wx - 40} 140 H${wx + 190} V170 H${wx - 40}Z`} fill="url(#g-gold)" />
        </g>
      ))}
      <Stars seed={8} count={24} maxY={0} />

      {/* back arch alcove behind the tree */}
      <path d="M380 800 V300 A220 220 0 0 1 820 300 V800Z" fill="#33091a" />
      <path d="M380 800 V300 A220 220 0 0 1 820 300 V800" fill="none" stroke="url(#g-gold)" strokeWidth={8} />
      <path d="M400 800 V305 A200 200 0 0 1 800 305 V800" fill="none" stroke="#c9a45c" strokeOpacity={0.4} strokeWidth={2} />

      {/* grand staircases curving down on both sides */}
      <g>
        <path d="M200 330 Q330 330 360 520 Q380 660 330 800 H170 Q260 660 240 520 Q225 400 200 330Z" fill="#3e1220" />
        <path d="M860 520 Q840 660 870 800 H1030 Q940 660 960 520 Q975 400 1000 330 Q870 330 860 520Z" fill="#3e1220" />
        {Array.from({ length: 12 }, (_, i) => {
          const t = i / 11;
          const y = 340 + t * 450;
          return (
            <g key={i} stroke="#1e060d" strokeWidth={2} opacity={0.7}>
              <path d={`M${205 + t * 20} ${y} H${360 - (1 - t) * 10 + t * -20}`} />
              <path d={`M${840 + (1 - t) * 10 + t * 20} ${y} H${995 - t * 20}`} />
            </g>
          );
        })}
        {/* balustrades */}
        <path d="M195 300 Q340 300 372 510 Q392 650 345 800" stroke="url(#g-gold)" strokeWidth={7} fill="none" />
        <path d="M1005 300 Q860 300 828 510 Q808 650 855 800" stroke="url(#g-gold)" strokeWidth={7} fill="none" />
        {Array.from({ length: 14 }, (_, i) => {
          const t = i / 13;
          const lx = 195 + (372 - 195) * Math.sin(t * Math.PI * 0.5) + (t > 0.6 ? -(t - 0.6) * 60 : 0);
          const ly = 300 + t * 500;
          return (
            <g key={i} stroke="#c9a45c" strokeWidth={3} opacity={0.75}>
              <line x1={lx} y1={ly} x2={lx} y2={ly + 34} />
              <line x1={1200 - lx} y1={ly} x2={1200 - lx} y2={ly + 34} />
            </g>
          );
        })}
        <FairyLights from={[195, 296]} ctrl={[330, 330]} to={[372, 500]} count={10} seed={21} />
        <FairyLights from={[1005, 296]} ctrl={[870, 330]} to={[828, 500]} count={10} seed={22} />
        <FairyLights from={[372, 520]} ctrl={[400, 680]} to={[345, 790]} count={8} seed={23} />
        <FairyLights from={[828, 520]} ctrl={[800, 680]} to={[855, 790]} count={8} seed={24} />
      </g>

      {/* polished marble floor */}
      <path d="M-200 800 H1400 V1100 H-200Z" fill="url(#floor)" />
      <g stroke="#c9a45c" strokeOpacity={0.18} strokeWidth={1.5}>
        {[-400, -200, 0, 200, 400, 600, 800, 1000, 1200, 1400, 1600].map((fx) => (
          <line key={fx} x1={600 + (fx - 600) * 0.3} y1={800} x2={fx} y2={1000} />
        ))}
        <line x1={-200} y1={850} x2={1400} y2={850} />
        <line x1={-200} y1={920} x2={1400} y2={920} />
      </g>
      <ellipse cx={600} cy={860} rx={420} ry={60} fill="url(#g-glow-soft)" opacity={0.6} />
    </StageSvg>
  );
});

export const BallroomMid = memo(function BallroomMid() {
  return (
    <StageSvg>
      <ChristmasTree x={600} y={170} h={640} seed={21} lights={54} ornaments={30} />
      <Fireplace x={900} y={600} w={260} h={220} />
      <Candle x={150} y={800} w={16} h={120} delay={0.4} />
      <Candle x={185} y={800} w={16} h={90} delay={1.3} />
      <Candle x={1015} y={590} w={10} h={50} delay={0.8} />
      <rect x={120} y={800} width={95} height={14} fill="url(#g-gold)" />
    </StageSvg>
  );
});

export const BallroomChandeliers = memo(function BallroomChandeliers() {
  return (
    <StageSvg>
      <Chandelier x={600} y={-10} s={0.95} chain={70} />
      <Chandelier x={180} y={-10} s={0.6} chain={110} />
      <Chandelier x={1020} y={-10} s={0.6} chain={110} />
    </StageSvg>
  );
});

export const BallroomFront = memo(function BallroomFront() {
  return (
    <StageSvg>
      {/* presents beneath the tree */}
      <Gift x={430} y={770} w={110} h={90} box="burgundy" ribbon="gold" />
      <Gift x={530} y={800} w={80} h={70} box="champagne" ribbon="burgundy" />
      <Gift x={615} y={760} w={120} h={110} box="gold" ribbon="burgundy" />
      <Gift x={720} y={805} w={76} h={64} box="ivory" ribbon="gold" />
      <Gift x={380} y={830} w={64} h={52} box="gold" ribbon="champagne" />
      <Gift x={790} y={830} w={70} h={56} box="burgundy" ribbon="champagne" />
      {/* garland swag across the top of the frame */}
      <g className="anim-branch" style={{ ['--tw-dur' as string]: '12s' }}>
        <PineBranch seed={51} length={420} transform="translate(-140 20) rotate(14)" />
        <PineBranch seed={52} length={420} transform="translate(1340 20) scale(-1 1) rotate(14)" />
        <PineBranch seed={53} length={340} transform="translate(300 60) rotate(4)" density={0.8} />
        <PineBranch seed={54} length={340} transform="translate(900 60) scale(-1 1) rotate(4)" density={0.8} />
      </g>
      <FairyLights from={[-100, 40]} ctrl={[300, 170]} to={[600, 70]} count={16} seed={31} />
      <FairyLights from={[600, 70]} ctrl={[900, 170]} to={[1300, 40]} count={16} seed={32} />
      <Bow x={600} y={66} s={0.75} color="champagne" />
      <Bauble x={330} y={170} r={18} variant="burgundy" string={60} sway delay={0.4} />
      <Bauble x={870} y={170} r={18} variant="gold" string={60} sway delay={1.2} />
      <Bauble x={420} y={135} r={12} variant="champagne" string={40} sway delay={2} />
      <Bauble x={780} y={135} r={12} variant="burgundy" string={40} sway delay={0.9} />
      {/* foreground pine sprays in the lower corners */}
      <g opacity={0.95}>
        <PineBranch seed={61} length={380} transform="translate(-160 1010) rotate(-28)" />
        <PineBranch seed={62} length={380} transform="translate(1360 1010) scale(-1 1) rotate(-28)" />
      </g>
    </StageSvg>
  );
});

/* ── Scene 07 · The finale room ──────────────────────────────────────── */

export const FinaleRoom = memo(function FinaleRoom() {
  return (
    <StageSvg>
      <rect x={-200} y={-100} width={1600} height={1200} fill="#2a0812" />
      <rect x={-200} y={60} width={1600} height={740} fill="url(#damask)" />
      <rect x={-200} y={-100} width={1600} height={160} fill="#1e060d" />
      <rect x={-200} y={56} width={1600} height={12} fill="url(#g-gold)" />
      {/* great window with snow */}
      <g>
        <path d="M400 760 V300 A200 200 0 0 1 800 300 V760Z" fill="url(#g-night)" />
        <Stars seed={19} count={30} maxY={0} />
        <path d="M400 760 V680 Q500 650 600 690 Q700 650 800 680 V760Z" fill="#efe6d8" opacity={0.55} />
        <SnowyPine x={480} y={560} h={170} seed={33} />
        <SnowyPine x={735} y={540} h={190} seed={34} />
        <path d="M400 760 V300 A200 200 0 0 1 800 300 V760Z" fill="none" stroke="url(#g-gold)" strokeWidth={10} />
        <g stroke="url(#g-gold)" strokeWidth={4}>
          <path d="M600 100 V760 M400 450 H800 M400 610 H800" />
          <path d="M600 300 L460 160 M600 300 L740 160" />
        </g>
        <path d="M395 760 H805 V786 H395Z" fill="url(#g-gold)" />
        {/* curtains */}
        <path d="M300 70 Q420 300 360 800 H260 Q300 420 240 70Z" fill="url(#g-burgundy-v)" />
        <path d="M900 70 Q780 300 840 800 H940 Q900 420 960 70Z" fill="url(#g-burgundy-v)" />
        <path d="M330 120 Q390 380 350 790" stroke="#000" strokeOpacity={0.25} strokeWidth={8} fill="none" />
        <path d="M870 120 Q810 380 850 790" stroke="#000" strokeOpacity={0.25} strokeWidth={8} fill="none" />
        <path d="M230 64 Q600 160 970 64 V90 Q600 190 230 90Z" fill="url(#g-burgundy-v)" />
        <path d="M230 90 Q600 190 970 90" stroke="url(#g-gold)" strokeWidth={4} fill="none" />
        <path d="M300 420 Q330 440 360 420" stroke="url(#g-gold)" strokeWidth={8} fill="none" />
        <path d="M840 420 Q870 440 900 420" stroke="url(#g-gold)" strokeWidth={8} fill="none" />
      </g>
      {/* floor */}
      <path d="M-200 800 H1400 V1100 H-200Z" fill="url(#floor)" />
      <ellipse cx={600} cy={870} rx={520} ry={70} fill="url(#g-glow-soft)" opacity={0.6} />
      {/* fireplace (left) and tree (right of window) */}
      <Fireplace x={40} y={590} w={280} h={230} />
      <ChristmasTree x={860} y={260} h={560} seed={44} lights={46} ornaments={26} />
      <Gift x={760} y={780} w={100} h={84} box="burgundy" ribbon="gold" />
      <Gift x={860} y={800} w={90} h={70} box="champagne" ribbon="burgundy" />
      <Gift x={950} y={770} w={110} h={96} box="gold" ribbon="burgundy" />
      <Gift x={700} y={830} w={64} h={50} box="ivory" ribbon="gold" />
      <Gift x={1050} y={830} w={70} h={52} box="burgundy" ribbon="champagne" />
      {/* armchair silhouettes by the fire */}
      <path d="M330 860 Q330 760 380 750 Q440 744 450 800 L456 860Z" fill="#4a0f22" stroke="url(#g-gold)" strokeWidth={2} />
      <path d="M318 830 H468 V870 H318Z" fill="#3a0b1b" />
      <Chandelier x={600} y={-10} s={0.85} chain={40} />
      <Candle x={560} y={760} w={12} h={60} delay={0.5} />
      <Candle x={640} y={760} w={12} h={46} delay={1.1} />
      <Candle x={600} y={760} w={14} h={80} delay={0.2} />
      <g transform="translate(600 76)">
        <path d={star(10, 4)} fill="url(#g-gold)" />
      </g>
    </StageSvg>
  );
});
