/**
 * Soft seams between scenes: a feathered gradient with a whisper of gold so
 * one scene dissolves into the next instead of cutting.
 */
export function SceneSeam({ from, to, height = '22svh', sparkle = true }: { from: string; to: string; height?: string; sparkle?: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none relative -my-px" style={{ height, background: `linear-gradient(to bottom, ${from}, ${to})` }}>
      {sparkle && (
        <div className="absolute left-1/2 top-1/2 h-px w-[min(70vw,520px)] -translate-x-1/2 -translate-y-1/2 opacity-70">
          <div className="gold-rule h-px w-full" />
          <div className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(224,189,120,0.45),transparent_65%)] anim-glow" />
        </div>
      )}
    </div>
  );
}

/**
 * Full-screen golden light used for scene-to-scene handovers (envelope →
 * wonderland, finale → envelope). Controlled by the `visible` prop.
 */
export default function GoldenLight({ visible, duration = 1.4 }: { visible: boolean; duration?: number }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[80]"
      style={{
        opacity: visible ? 1 : 0,
        transition: `opacity ${duration}s ease`,
        background: 'radial-gradient(circle at 50% 50%, #fff8e6 0%, #f3dfae 35%, #e0bd78 70%, #c9a45c 100%)',
      }}
    />
  );
}
