import { forwardRef, type CSSProperties, type ReactNode } from 'react';

/**
 * A fixed-proportion "film set" (default 1200 × 1000 units) that always
 * covers its parent like `object-fit: cover` and stays centred. Every layer
 * inside uses the same coordinate system, so SVG artwork and HTML elements
 * (doors, text anchors) line up perfectly at any screen size.
 * The parent needs `container-type: size` (class `stage-host`).
 */
export const STAGE_W = 1200;
export const STAGE_H = 1000;

export const Stage = forwardRef<HTMLDivElement, { children: ReactNode; className?: string; style?: CSSProperties; focusY?: number }>(function Stage(
  { children, className = '', style, focusY = 50 },
  ref,
) {
  return (
    <div
      className="stage-frame pointer-events-none absolute"
      style={{ ['--focus-y' as string]: `${focusY}%` }}
    >
      <div ref={ref} className={`absolute inset-0 ${className}`} style={style}>
        {children}
      </div>
    </div>
  );
});

/** Full-stage SVG layer sharing the stage coordinate system. */
export function StageSvg({ children, className = '', style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} className={`absolute inset-0 h-full w-full overflow-visible ${className}`} style={style} aria-hidden="true">
      {children}
    </svg>
  );
}

/** Positions an HTML element using stage units. */
export function at(x: number, y: number, w: number, h: number): CSSProperties {
  return {
    position: 'absolute',
    left: `${(x / STAGE_W) * 100}%`,
    top: `${(y / STAGE_H) * 100}%`,
    width: `${(w / STAGE_W) * 100}%`,
    height: `${(h / STAGE_H) * 100}%`,
  };
}
