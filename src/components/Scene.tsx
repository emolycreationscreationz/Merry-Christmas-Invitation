import { forwardRef, useImperativeHandle, useRef, type ReactNode } from 'react';
import { useInView } from '../hooks/useInView';

/** Section wrapper that pauses its decorative CSS animations while offscreen. */
const Scene = forwardRef<HTMLElement, { id: string; labelledBy: string; className?: string; children: ReactNode }>(function Scene(
  { id, labelledBy, className = '', children },
  ref,
) {
  const inner = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => inner.current as HTMLElement);
  const inView = useInView(inner, '150px');
  return (
    <section ref={inner} id={id} aria-labelledby={labelledBy} className={`relative ${inView ? '' : 'is-offscreen'} ${className}`}>
      {children}
    </section>
  );
});

export default Scene;
