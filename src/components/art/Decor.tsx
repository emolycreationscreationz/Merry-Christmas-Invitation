/**
 * Procedural vector Christmas décor. Every piece is drawn in code (seeded,
 * deterministic) so the invitation needs no third-party artwork and stays
 * crisp on every screen. All pieces render as SVG <g> groups.
 */
import { memo, useMemo, type CSSProperties } from 'react';
import { rng } from '../../utils/random';

const vars = (o: Record<string, string>) => o as CSSProperties;

/* ── Pine branch ──────────────────────────────────────────────────────── */

interface BranchProps {
  seed?: number;
  length?: number;
  snow?: boolean;
  density?: number;
  className?: string;
  style?: CSSProperties;
  transform?: string;
}

export const PineBranch = memo(function PineBranch({ seed = 1, length = 420, snow = false, density = 1, className, style, transform }: BranchProps) {
  const data = useMemo(() => {
    const r = rng(seed);
    const bend = (t: number) => Math.sin(t * Math.PI) * -18 * (0.6 + r() * 0.4);
    const layers: string[][] = [[], [], []];
    const twigs: string[] = [];
    const snowDots: { x: number; y: number; r: number }[] = [];
    const twigCount = Math.round(5 + length / 70);
    // main stem
    const stem: string[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      stem.push(`${i ? 'L' : 'M'}${(t * length).toFixed(1)} ${bend(t).toFixed(1)}`);
    }
    const needlesOn = (x0: number, y0: number, ang: number, len: number, n: number) => {
      for (let k = 0; k < n; k++) {
        const t = k / n;
        const px = x0 + Math.cos(ang) * len * t;
        const py = y0 + Math.sin(ang) * len * t;
        const nl = (14 + r() * 12) * (1 - t * 0.45);
        for (const side of [-1, 1]) {
          const a = ang + side * (0.75 + r() * 0.35) - side * 0.15;
          const ex = px + Math.cos(a) * nl;
          const ey = py + Math.sin(a) * nl;
          const layer = Math.floor(r() * 3);
          layers[layer].push(`M${px.toFixed(1)} ${py.toFixed(1)}Q${((px + ex) / 2 + side).toFixed(1)} ${((py + ey) / 2 - 1).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
          if (snow && side === -1 && r() < 0.18) snowDots.push({ x: ex, y: ey - 1, r: 1.6 + r() * 2.2 });
        }
      }
    };
    needlesOn(0, 0, 0, length, Math.round((length / 4.2) * density));
    for (let i = 0; i < twigCount; i++) {
      const t = 0.08 + (i / twigCount) * 0.85;
      const x0 = t * length;
      const y0 = bend(t);
      const side = i % 2 ? 1 : -1;
      const ang = side * (0.5 + r() * 0.45) + 0.05;
      const len = (60 + r() * 70) * (1 - t * 0.4);
      twigs.push(`M${x0.toFixed(1)} ${y0.toFixed(1)}L${(x0 + Math.cos(ang) * len).toFixed(1)} ${(y0 + Math.sin(ang) * len).toFixed(1)}`);
      needlesOn(x0, y0, ang, len, Math.round((len / 4) * density));
    }
    return { stem: stem.join(''), twigs: twigs.join(''), layers: layers.map((l) => l.join('')), snowDots };
  }, [seed, length, snow, density]);

  return (
    <g className={className} style={style} transform={transform}>
      <path d={data.layers[0]} stroke="#0f2219" strokeWidth={2.6} strokeLinecap="round" fill="none" />
      <path d={data.stem + data.twigs} stroke="#3b2316" strokeWidth={3} strokeLinecap="round" fill="none" />
      <path d={data.layers[1]} stroke="#1f3d31" strokeWidth={2.3} strokeLinecap="round" fill="none" />
      <path d={data.layers[2]} stroke="#3a6150" strokeWidth={1.7} strokeLinecap="round" fill="none" opacity={0.9} />
      {data.snowDots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#fff6e8" opacity={0.92} />
      ))}
    </g>
  );
});

/* ── Bauble ───────────────────────────────────────────────────────────── */

export type BaubleVariant = 'burgundy' | 'gold' | 'champagne';

interface BaubleProps {
  x: number;
  y: number;
  r: number;
  variant?: BaubleVariant;
  string?: number;
  sway?: boolean;
  delay?: number;
  fluted?: boolean;
}

export function Bauble({ x, y, r, variant = 'burgundy', string = 0, sway = false, delay = 0, fluted = false }: BaubleProps) {
  const fill = `url(#g-bauble-${variant})`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={sway ? 'anim-sway' : undefined} style={vars({ '--tw-delay': `${delay}s`, '--tw-dur': `${5 + (delay % 3)}s` })}>
        {string > 0 && <line x1={0} y1={-string} x2={0} y2={-r - r * 0.2} stroke="#c9a45c" strokeWidth={Math.max(0.6, r * 0.04)} opacity={0.8} />}
        <rect x={-r * 0.22} y={-r * 1.22} width={r * 0.44} height={r * 0.3} rx={r * 0.06} fill="url(#g-gold-v)" />
        <circle cx={0} cy={0} r={r} fill={fill} />
        {fluted && (
          <g opacity={0.35} stroke="#fff3d6" strokeWidth={r * 0.03} fill="none">
            <ellipse cx={0} cy={0} rx={r * 0.35} ry={r} />
            <ellipse cx={0} cy={0} rx={r * 0.72} ry={r} />
          </g>
        )}
        <ellipse cx={0} cy={r * 0.05} rx={r} ry={r * 0.18} fill="none" stroke="#e0bd78" strokeWidth={r * 0.06} opacity={0.55} />
        <ellipse cx={-r * 0.34} cy={-r * 0.38} rx={r * 0.22} ry={r * 0.13} fill="#fff" opacity={0.55} transform={`rotate(-35 ${-r * 0.34} ${-r * 0.38})`} />
      </g>
    </g>
  );
}

/* ── Silk bow ─────────────────────────────────────────────────────────── */

export function Bow({ x, y, s = 1, color = 'champagne' }: { x: number; y: number; s?: number; color?: 'champagne' | 'burgundy' | 'gold' }) {
  const fill = color === 'champagne' ? 'url(#g-champagne-ribbon)' : color === 'gold' ? 'url(#g-gold)' : 'url(#g-burgundy-v)';
  const edge = color === 'burgundy' ? '#c9a45c' : '#9c7a44';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-4 4 C-18 30 -26 52 -34 74 L-20 70 L-12 82 C-6 56 -2 30 4 6 Z" fill={fill} stroke={edge} strokeWidth={0.8} />
      <path d="M4 4 C18 30 26 52 34 74 L20 70 L12 82 C6 56 2 30 -4 6 Z" fill={fill} stroke={edge} strokeWidth={0.8} />
      <path d="M0 0 C-14 -26 -52 -30 -54 -8 C-56 12 -24 12 0 0 Z" fill={fill} stroke={edge} strokeWidth={0.8} />
      <path d="M0 0 C14 -26 52 -30 54 -8 C56 12 24 12 0 0 Z" fill={fill} stroke={edge} strokeWidth={0.8} />
      <path d="M-40 -10 C-30 -14 -16 -8 -6 -2" stroke="#fff" strokeOpacity={0.4} strokeWidth={1.4} fill="none" />
      <path d="M40 -10 C30 -14 16 -8 6 -2" stroke="#000" strokeOpacity={0.15} strokeWidth={1.4} fill="none" />
      <ellipse cx={0} cy={0} rx={9} ry={11} fill={fill} stroke={edge} strokeWidth={0.8} />
    </g>
  );
}

/* ── Candle ───────────────────────────────────────────────────────────── */

export function Candle({ x, y, w = 14, h = 70, delay = 0, glow = 1 }: { x: number; y: number; w?: number; h?: number; delay?: number; glow?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx={0} cy={-h - w * 0.9} r={w * 4.2 * glow} fill="url(#g-glow-soft)" className="anim-glow" />
      <rect x={-w / 2} y={-h} width={w} height={h} rx={w * 0.15} fill="url(#g-candle)" />
      <path d={`M${-w / 2} ${-h + 2} q${w * 0.25} ${w * 0.5} ${w * 0.15} ${w}`} stroke="#fff" strokeOpacity={0.6} strokeWidth={1.2} fill="none" />
      <line x1={0} y1={-h} x2={0} y2={-h - w * 0.35} stroke="#3a2a1a" strokeWidth={1.2} />
      <g className="anim-flicker" style={vars({ '--tw-delay': `${delay}s` })}>
        <ellipse cx={0} cy={-h - w * 0.95} rx={w * 0.34} ry={w * 0.85} fill="url(#g-flame)" />
        <ellipse cx={0} cy={-h - w * 0.7} rx={w * 0.12} ry={w * 0.3} fill="#fff" opacity={0.9} />
      </g>
    </g>
  );
}

/* ── Fairy lights ─────────────────────────────────────────────────────── */

interface LightsProps {
  /** quadratic bezier: start, control, end */
  from: [number, number];
  ctrl: [number, number];
  to: [number, number];
  count?: number;
  seed?: number;
  size?: number;
  wire?: boolean;
}

export const FairyLights = memo(function FairyLights({ from, ctrl, to, count = 18, seed = 3, size = 1, wire = true }: LightsProps) {
  const bulbs = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, (_, i) => {
      const t = (i + 0.5) / count;
      const x = (1 - t) ** 2 * from[0] + 2 * (1 - t) * t * ctrl[0] + t * t * to[0];
      const y = (1 - t) ** 2 * from[1] + 2 * (1 - t) * t * ctrl[1] + t * t * to[1];
      return { x, y, d: (r() * 4).toFixed(2), dur: (2.2 + r() * 2.6).toFixed(2) };
    });
  }, [from, ctrl, to, count, seed]);
  return (
    <g>
      {wire && <path d={`M${from[0]} ${from[1]}Q${ctrl[0]} ${ctrl[1]} ${to[0]} ${to[1]}`} stroke="#2a1a10" strokeWidth={1.2 * size} fill="none" opacity={0.7} />}
      {bulbs.map((b, i) => (
        <g key={i} className="anim-twinkle" style={vars({ '--tw-delay': `${b.d}s`, '--tw-dur': `${b.dur}s` })}>
          <circle cx={b.x} cy={b.y + 3 * size} r={11 * size} fill="url(#g-glow)" />
          <circle cx={b.x} cy={b.y + 3 * size} r={2.2 * size} fill="#fff7dc" />
        </g>
      ))}
    </g>
  );
});

/* ── Wreath ───────────────────────────────────────────────────────────── */

export const Wreath = memo(function Wreath({ x, y, r = 60, seed = 11, lights = true }: { x: number; y: number; r?: number; seed?: number; lights?: boolean }) {
  const d = useMemo(() => {
    const rand = rng(seed);
    const layers: string[][] = [[], [], []];
    const n = Math.round(r * 5.5);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand() * 0.05;
      const rr = r * (0.72 + rand() * 0.5);
      const px = Math.cos(a) * rr;
      const py = Math.sin(a) * rr;
      const na = a + Math.PI / 2 + (rand() - 0.5) * 1.6;
      const nl = r * (0.16 + rand() * 0.14);
      layers[Math.floor(rand() * 3)].push(`M${px.toFixed(1)} ${py.toFixed(1)}l${(Math.cos(na) * nl).toFixed(1)} ${(Math.sin(na) * nl).toFixed(1)}`);
    }
    const baubles = Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2 + 0.3;
      return { x: Math.cos(a) * r * 0.95, y: Math.sin(a) * r * 0.95, v: (['burgundy', 'gold', 'champagne'] as BaubleVariant[])[i % 3], s: r * (0.1 + rand() * 0.05) };
    });
    const bulbs = Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const rr = r * (0.8 + rand() * 0.35);
      return { x: Math.cos(a) * rr, y: Math.sin(a) * rr, d: (rand() * 3).toFixed(2) };
    });
    return { layers: layers.map((l) => l.join('')), baubles, bulbs };
  }, [r, seed]);
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * 1.05} fill="none" stroke="#0c1a13" strokeWidth={r * 0.42} opacity={0.9} />
      <path d={d.layers[0]} stroke="#10241a" strokeWidth={r * 0.06} strokeLinecap="round" />
      <path d={d.layers[1]} stroke="#244a39" strokeWidth={r * 0.05} strokeLinecap="round" />
      <path d={d.layers[2]} stroke="#3e6a56" strokeWidth={r * 0.035} strokeLinecap="round" />
      {d.baubles.map((b, i) => (
        <Bauble key={i} x={b.x} y={b.y} r={b.s} variant={b.v} />
      ))}
      {lights &&
        d.bulbs.map((b, i) => (
          <g key={i} className="anim-twinkle" style={vars({ '--tw-delay': `${b.d}s` })}>
            <circle cx={b.x} cy={b.y} r={r * 0.13} fill="url(#g-glow)" />
            <circle cx={b.x} cy={b.y} r={r * 0.028} fill="#fff7dc" />
          </g>
        ))}
      <Bow x={0} y={r * 0.86} s={r / 75} color="burgundy" />
    </g>
  );
});

/* ── Christmas tree ───────────────────────────────────────────────────── */

export const ChristmasTree = memo(function ChristmasTree({ x, y, h = 600, seed = 21, lights = 46, ornaments = 26 }: { x: number; y: number; h?: number; seed?: number; lights?: number; ornaments?: number }) {
  const d = useMemo(() => {
    const r = rng(seed);
    const tiers = 7;
    const w = h * 0.62;
    const tierPaths: string[] = [];
    const texture: string[][] = [[], []];
    const halfW = (yy: number) => (yy / h) * (w / 2);
    for (let i = 0; i < tiers; i++) {
      const top = (i / tiers) * h * 0.92 - (i ? h * 0.05 : 0);
      const bottom = ((i + 1) / tiers) * h * 0.92 + h * 0.08 * (i === tiers - 1 ? 0.2 : 1);
      const hw = halfW(bottom) * (1.02 + r() * 0.05);
      const scallops = 4 + i;
      let p = `M0 ${top.toFixed(1)}`;
      p += `Q${(-hw * 0.5).toFixed(1)} ${((top + bottom) / 2).toFixed(1)} ${(-hw).toFixed(1)} ${bottom.toFixed(1)}`;
      for (let s = 0; s < scallops; s++) {
        const x1 = -hw + ((s + 1) / scallops) * hw * 2;
        const xm = -hw + ((s + 0.5) / scallops) * hw * 2;
        p += `Q${xm.toFixed(1)} ${(bottom - h * 0.03 - r() * h * 0.015).toFixed(1)} ${x1.toFixed(1)} ${bottom.toFixed(1)}`;
      }
      p += `Q${(hw * 0.5).toFixed(1)} ${((top + bottom) / 2).toFixed(1)} 0 ${top.toFixed(1)}Z`;
      tierPaths.push(p);
      for (let k = 0; k < 26 + i * 6; k++) {
        const yy = top + (bottom - top) * (0.25 + r() * 0.75);
        const xx = (r() * 2 - 1) * halfW(yy) * 0.92;
        const a = (xx < 0 ? Math.PI * 0.75 : Math.PI * 0.25) + (r() - 0.5) * 0.6;
        const l = h * (0.012 + r() * 0.018);
        texture[r() < 0.6 ? 0 : 1].push(`M${xx.toFixed(1)} ${yy.toFixed(1)}l${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}`);
      }
    }
    const place = (count: number, minY: number) =>
      Array.from({ length: count }, () => {
        const yy = minY + r() * (h * 0.94 - minY);
        return { x: (r() * 2 - 1) * halfW(yy) * 0.8, y: yy, d: (r() * 4).toFixed(2), dur: (2 + r() * 3).toFixed(2) };
      });
    const garlands = [0.3, 0.52, 0.74].map((t) => {
      const yy = t * h;
      const hw = halfW(yy + h * 0.06) * 0.95;
      return `M${-hw} ${yy - h * 0.03}Q0 ${yy + h * 0.09} ${hw} ${yy + h * 0.02}`;
    });
    return {
      tierPaths,
      texture: texture.map((t) => t.join('')),
      lights: place(lights, h * 0.08),
      ornaments: place(ornaments, h * 0.14).map((o, i) => ({ ...o, v: (['burgundy', 'gold', 'champagne'] as BaubleVariant[])[i % 3], s: h * (0.016 + r() * 0.012) })),
      garlands,
      trunkW: h * 0.07,
    };
  }, [h, seed, lights, ornaments]);

  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={h * 0.55} rx={h * 0.55} ry={h * 0.6} fill="url(#g-glow-soft)" opacity={0.75} />
      <rect x={-d.trunkW / 2} y={h * 0.9} width={d.trunkW} height={h * 0.09} fill="#2a140c" />
      {d.tierPaths.map((p, i) => (
        <path key={i} d={p} fill="url(#g-pine)" stroke="#0b1912" strokeWidth={1.2} />
      ))}
      <path d={d.texture[0]} stroke="#3e6a56" strokeWidth={h * 0.004} strokeLinecap="round" opacity={0.75} />
      <path d={d.texture[1]} stroke="#0a1710" strokeWidth={h * 0.005} strokeLinecap="round" opacity={0.8} />
      {d.garlands.map((g, i) => (
        <path key={i} d={g} stroke="url(#g-champagne-ribbon)" strokeWidth={h * 0.012} fill="none" opacity={0.9} strokeLinecap="round" />
      ))}
      {d.ornaments.map((o, i) => (
        <Bauble key={i} x={o.x} y={o.y} r={o.s} variant={o.v} />
      ))}
      {d.lights.map((l, i) => (
        <g key={i} className="anim-twinkle" style={vars({ '--tw-delay': `${l.d}s`, '--tw-dur': `${l.dur}s` })}>
          <circle cx={l.x} cy={l.y} r={h * 0.024} fill="url(#g-glow)" />
          <circle cx={l.x} cy={l.y} r={h * 0.0045} fill="#fff8e1" />
        </g>
      ))}
      <g transform={`translate(0 ${-h * 0.035})`}>
        <circle r={h * 0.09} fill="url(#g-glow)" className="anim-glow" />
        <path d={star(h * 0.045, h * 0.019)} fill="url(#g-gold)" stroke="#fff3cf" strokeWidth={0.8} />
      </g>
    </g>
  );
});

export function star(R: number, r: number, points = 5) {
  let p = '';
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 ? r : R;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    p += `${i ? 'L' : 'M'}${(Math.cos(a) * rad).toFixed(2)} ${(Math.sin(a) * rad).toFixed(2)}`;
  }
  return p + 'Z';
}

/* ── Crystal chandelier ───────────────────────────────────────────────── */

export const Chandelier = memo(function Chandelier({ x, y, s = 1, chain = 120 }: { x: number; y: number; s?: number; chain?: number }) {
  const arms = [-1, -0.6, -0.2, 0.2, 0.6, 1];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={chain + 60} rx={210} ry={150} fill="url(#g-glow-soft)" className="anim-glow" />
      <line x1={0} y1={0} x2={0} y2={chain} stroke="url(#g-gold-v)" strokeWidth={3} />
      <ellipse cx={0} cy={chain + 6} rx={22} ry={10} fill="url(#g-gold)" />
      <path d={`M-14 ${chain + 10} Q0 ${chain + 70} 14 ${chain + 10}Z`} fill="url(#g-gold)" />
      {arms.map((a, i) => {
        const ax = a * 110;
        const ay = chain + 52 + Math.abs(a) * -8;
        return (
          <g key={i}>
            <path d={`M0 ${chain + 34} Q${ax * 0.6} ${chain + 90} ${ax} ${ay}`} stroke="url(#g-gold)" strokeWidth={4} fill="none" />
            <ellipse cx={ax} cy={ay} rx={10} ry={4} fill="url(#g-gold)" />
            <Candle x={ax} y={ay - 2} w={7} h={26} delay={i * 0.37} glow={0.8} />
            {[0, 1, 2].map((k) => (
              <path key={k} d={`M${ax - 4 + k * 4} ${ay + 6} l-3 ${10 + k * 6} l3 ${8} l3 -8 z`} fill="url(#g-crystal)" opacity={0.85} />
            ))}
          </g>
        );
      })}
      {Array.from({ length: 13 }, (_, i) => {
        const t = i / 12;
        const cx = -110 + t * 220;
        const cy = chain + 70 + Math.sin(t * Math.PI) * 34;
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r={2.4} fill="#fffaf0" opacity={0.9} />
            <path d={`M${cx} ${cy + 3} l-4 9 l4 9 l4 -9 z`} fill="url(#g-crystal)" />
          </g>
        );
      })}
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d={`M${-36 + i * 12} ${chain + 64} l-5 ${18 + (i % 3) * 8} l5 12 l5 -12 z`} fill="url(#g-crystal)" />
      ))}
    </g>
  );
});

/* ── Gift box ─────────────────────────────────────────────────────────── */

export function Gift({ x, y, w, h, box = 'burgundy', ribbon = 'gold' }: { x: number; y: number; w: number; h: number; box?: 'burgundy' | 'champagne' | 'gold' | 'ivory'; ribbon?: 'gold' | 'champagne' | 'burgundy' }) {
  const boxFill = box === 'burgundy' ? 'url(#g-burgundy-v)' : box === 'gold' ? 'url(#g-gold-v)' : box === 'ivory' ? '#f7eedc' : 'url(#g-champagne-ribbon)';
  const ribFill = ribbon === 'gold' ? 'url(#g-gold)' : ribbon === 'champagne' ? 'url(#g-champagne-ribbon)' : '#650d24';
  const lid = h * 0.2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={w / 2} cy={h + 2} rx={w * 0.62} ry={h * 0.07} fill="#000" opacity={0.35} />
      <rect x={0} y={lid * 0.6} width={w} height={h - lid * 0.6} fill={boxFill} />
      <rect x={w * 0.75} y={lid * 0.6} width={w * 0.25} height={h - lid * 0.6} fill="#000" opacity={0.16} />
      <rect x={-w * 0.04} y={0} width={w * 1.08} height={lid} fill={boxFill} />
      <rect x={-w * 0.04} y={lid - 3} width={w * 1.08} height={3} fill="#000" opacity={0.2} />
      <rect x={w * 0.44} y={0} width={w * 0.12} height={h} fill={ribFill} />
      <rect x={0} y={lid + (h - lid) * 0.42} width={w} height={h * 0.08} fill={ribFill} opacity={0.95} />
      <Bow x={w / 2} y={0} s={Math.min(w, h) / 150} color={ribbon === 'burgundy' ? 'burgundy' : ribbon === 'gold' ? 'gold' : 'champagne'} />
    </g>
  );
}

/* ── Fireplace ────────────────────────────────────────────────────────── */

export function Fireplace({ x, y, w = 320, h = 260 }: { x: number; y: number; w?: number; h?: number }) {
  const ow = w * 0.56;
  const oh = h * 0.56;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={w / 2} cy={h * 0.7} rx={w * 0.9} ry={h * 0.7} fill="url(#g-glow-soft)" className="anim-glow" />
      <rect x={0} y={h * 0.12} width={w} height={h * 0.88} fill="url(#g-stone)" stroke="#c9a45c" strokeOpacity={0.5} />
      <rect x={-w * 0.06} y={0} width={w * 1.12} height={h * 0.13} fill="url(#g-wood)" stroke="url(#g-gold)" strokeWidth={2} />
      <path d={`M${(w - ow) / 2} ${h} V${h - oh + ow * 0.25} Q${w / 2} ${h - oh - ow * 0.15} ${(w + ow) / 2} ${h - oh + ow * 0.25} V${h}Z`} fill="#0d0303" stroke="url(#g-gold)" strokeWidth={3} />
      <g className="anim-flicker" style={vars({ '--tw-delay': '0.2s' })}>
        <ellipse cx={w / 2} cy={h - oh * 0.28} rx={ow * 0.38} ry={oh * 0.42} fill="url(#g-fire)" />
      </g>
      <g className="anim-flicker" style={vars({ '--tw-delay': '0.9s' })}>
        <ellipse cx={w / 2 - ow * 0.14} cy={h - oh * 0.22} rx={ow * 0.18} ry={oh * 0.3} fill="url(#g-fire)" />
        <ellipse cx={w / 2 + ow * 0.16} cy={h - oh * 0.2} rx={ow * 0.16} ry={oh * 0.26} fill="url(#g-fire)" />
      </g>
      <rect x={(w - ow) / 2 + ow * 0.12} y={h - oh * 0.1} width={ow * 0.76} height={oh * 0.08} rx={4} fill="#3a1a0c" />
      <rect x={w * 0.1} y={h * 0.18} width={w * 0.8} height={2} fill="url(#g-gold)" opacity={0.6} />
      {/* garland along mantel */}
      <PineBranch seed={77} length={w * 0.62} transform={`translate(${-w * 0.08} ${h * 0.02}) scale(0.9)`} />
      <PineBranch seed={78} length={w * 0.62} transform={`translate(${w * 1.08} ${h * 0.02}) scale(-0.9 0.9)`} />
      <FairyLights from={[-w * 0.05, h * 0.06]} ctrl={[w / 2, h * 0.2]} to={[w * 1.05, h * 0.06]} count={14} seed={5} size={0.9} />
      <Candle x={w * 0.14} y={-2} w={11} h={46} delay={0.3} />
      <Candle x={w * 0.24} y={-2} w={11} h={32} delay={1.1} />
      <Candle x={w * 0.86} y={-2} w={11} h={46} delay={0.7} />
      <Candle x={w * 0.76} y={-2} w={11} h={32} delay={1.6} />
    </g>
  );
}

/* ── Snowflake emblem (wax seal) ─────────────────────────────────────── */

export function SnowflakeEmblem({ r = 30, stroke = 3 }: { r?: number; stroke?: number }) {
  const arms = Array.from({ length: 6 }, (_, i) => i * 60);
  return (
    <g strokeLinecap="round" fill="none" strokeWidth={stroke}>
      {arms.map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <line x1={0} y1={0} x2={0} y2={-r} />
          <polyline points={`${-r * 0.22},${-r * 0.62} 0,${-r * 0.45} ${r * 0.22},${-r * 0.62}`} />
          <polyline points={`${-r * 0.17},${-r * 0.88} 0,${-r * 0.76} ${r * 0.17},${-r * 0.88}`} />
        </g>
      ))}
      <circle r={r * 0.13} />
    </g>
  );
}

/* ── Ornamental gold flourish (dividers & corners) ───────────────────── */

export function Flourish({ width = 220, className }: { width?: number; className?: string }) {
  return (
    <svg viewBox="0 0 220 24" width={width} height={(width * 24) / 220} className={className} aria-hidden="true">
      <g fill="none" stroke="url(#g-gold)" strokeWidth={1.3} strokeLinecap="round">
        <path d="M4 12 H82" />
        <path d="M138 12 H216" />
        <path d="M82 12 C92 2 100 2 104 9 C107 14 102 18 98 15" />
        <path d="M138 12 C128 2 120 2 116 9 C113 14 118 18 122 15" />
        <path d="M82 12 C92 22 100 22 104 15" />
        <path d="M138 12 C128 22 120 22 116 15" />
      </g>
      <path d="M110 4 L114 12 L110 20 L106 12Z" fill="url(#g-gold)" />
      <circle cx={4} cy={12} r={1.8} fill="#c9a45c" />
      <circle cx={216} cy={12} r={1.8} fill="#c9a45c" />
    </svg>
  );
}

export function GoldCorner({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 120 120" className={className} style={style} aria-hidden="true">
      <g fill="none" stroke="url(#g-gold)" strokeLinecap="round">
        <path d="M6 114 V40 C6 20 20 6 40 6 H114" strokeWidth={1.6} />
        <path d="M14 114 V46 C14 28 28 14 46 14 H114" strokeWidth={0.8} />
        <path d="M24 60 C24 38 38 24 60 24" strokeWidth={1.2} />
        <path d="M30 30 C42 34 50 46 46 56 C43 63 34 62 34 55 C34 49 41 47 44 51" strokeWidth={1.2} />
        <path d="M40 22 C48 18 60 22 64 30" strokeWidth={1} />
        <path d="M22 40 C18 48 22 60 30 64" strokeWidth={1} />
      </g>
      <path d="M6 6 l7 0 l0 7 l-7 0z" fill="url(#g-gold)" transform="rotate(45 9.5 9.5)" />
      <circle cx={60} cy={24} r={2} fill="#e0bd78" />
      <circle cx={24} cy={60} r={2} fill="#e0bd78" />
    </svg>
  );
}
