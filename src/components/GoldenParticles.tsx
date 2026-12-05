import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../hooks/useReducedMotion';
import { useInView } from '../hooks/useInView';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  r: number;
  hue: number;
}

type BurstFn = (x: number, y: number, count?: number, spread?: number) => void;
let burstImpl: BurstFn | null = null;

/** Emits an elegant burst of golden sparks at viewport coordinates. */
export function goldenBurst(x: number, y: number, count = 70, spread = 1) {
  burstImpl?.(x, y, count, spread);
}

const COLORS = ['255,241,207', '224,189,120', '201,164,92', '255,250,236'];

function drawSpark(ctx: CanvasRenderingContext2D, s: Spark, alpha: number) {
  const c = COLORS[s.hue];
  const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
  g.addColorStop(0, `rgba(${c},${alpha})`);
  g.addColorStop(0.3, `rgba(${c},${alpha * 0.45})`);
  g.addColorStop(1, `rgba(${c},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(s.x, s.y, s.r * 4, 0, Math.PI * 2);
  ctx.fill();
}

/** Fixed full-screen layer that renders bursts only while sparks are alive. */
export function GoldenBurstLayer() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let sparks: Spark[] = [];
    let raf = 0;
    let running = false;
    let last = 0;
    const resize = () => {
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.globalCompositeOperation = 'lighter';
      sparks = sparks.filter((s) => (s.life += dt) < s.max);
      for (const s of sparks) {
        s.vx *= 0.985;
        s.vy = s.vy * 0.985 + 22 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const t = s.life / s.max;
        drawSpark(ctx, s, Math.sin(Math.PI * Math.min(1, t * 1.6 + 0.05)) * (1 - t));
      }
      ctx.globalCompositeOperation = 'source-over';
      if (sparks.length) raf = requestAnimationFrame(loop);
      else running = false;
    };
    burstImpl = (x, y, count = 70, spread = 1) => {
      const n = prefersReducedMotion() ? Math.round(count * 0.25) : count;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = (40 + Math.random() * 170) * spread;
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0, max: 1.1 + Math.random() * 1.5, r: 0.8 + Math.random() * 2.2, hue: Math.floor(Math.random() * COLORS.length) });
      }
      if (!running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    resize();
    window.addEventListener('resize', resize);
    return () => {
      burstImpl = null;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] h-full w-full" />;
}

/**
 * Slowly drifting golden motes that live inside a scene. The canvas sizes to
 * its parent and stops rendering whenever the scene is offscreen.
 */
export default function GoldenParticles({ density = 1, className = '' }: { density?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const inView = useInView(ref, '100px');

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !inView) return;
    const reduced = prefersReducedMotion();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let motes: (Spark & { phase: number })[] = [];
    let raf = 0;
    let last = performance.now();
    const spawn = (anyY: boolean) => ({
      x: Math.random() * w,
      y: anyY ? Math.random() * h : h + 10,
      vx: (Math.random() - 0.5) * 8,
      vy: -(6 + Math.random() * 16),
      life: 0,
      max: 1,
      r: 0.6 + Math.random() * 1.8,
      hue: Math.floor(Math.random() * COLORS.length),
      phase: Math.random() * Math.PI * 2,
    });
    const resize = () => {
      const rect = canvas.parentElement!.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(70, (w * h) / 16000) * density * (reduced ? 0.4 : 1));
      motes = Array.from({ length: n }, () => spawn(true));
    };
    const frame = (dt: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (const m of motes) {
        m.phase += dt;
        m.x += (m.vx + Math.sin(m.phase * 0.7) * 6) * dt;
        m.y += m.vy * dt;
        if (m.y < -10) Object.assign(m, spawn(false));
        drawSpark(ctx, m, 0.35 + Math.sin(m.phase * 1.7) * 0.25);
      }
      ctx.globalCompositeOperation = 'source-over';
    };
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      frame(dt);
      raf = requestAnimationFrame(loop);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement!);
    if (reduced) frame(0);
    else raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [inView, density]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
