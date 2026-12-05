import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../hooks/useReducedMotion';

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  sway: number;
  phase: number;
  a: number;
}

/**
 * Global, lightweight canvas snowfall shared by every scene so the weather
 * stays continuous. Density adapts to screen size, rendering pauses while the
 * tab is hidden, and reduced-motion users get a still, sparse snowscape.
 */
export default function Snowfall({ intensity = 1, className = '' }: { intensity?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const intensityRef = useRef(intensity);
  intensityRef.current = intensity;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const reduced = prefersReducedMotion();
    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    let raf = 0;
    let last = performance.now();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const make = (anyY: boolean): Flake => {
      const depth = Math.random();
      return {
        x: Math.random() * w,
        y: anyY ? Math.random() * h : -10,
        r: 0.6 + depth * 2.6,
        vy: 14 + depth * 46,
        sway: 6 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        a: 0.25 + depth * 0.6,
      };
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(170, (w * h) / 9000) * (reduced ? 0.35 : 1));
      flakes = Array.from({ length: target }, () => make(true));
      if (reduced) draw(0);
    };

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, w, h);
      const k = intensityRef.current;
      const visible = Math.floor(flakes.length * Math.min(1, Math.max(0, k)));
      for (let i = 0; i < visible; i++) {
        const f = flakes[i];
        if (dt) {
          f.y += f.vy * dt;
          f.phase += dt * 0.8;
          if (f.y > h + 10) Object.assign(f, make(false));
        }
        const x = f.x + Math.sin(f.phase) * f.sway;
        ctx.globalAlpha = f.a;
        ctx.fillStyle = '#fff6e8';
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        if (f.r > 2.4) {
          ctx.globalAlpha = f.a * 0.18;
          ctx.beginPath();
          ctx.arc(x, f.y, f.r * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      draw(dt);
      raf = requestAnimationFrame(loop);
    };

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduced) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVis);
    if (!reduced) raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none fixed inset-0 ${className}`} />;
}
