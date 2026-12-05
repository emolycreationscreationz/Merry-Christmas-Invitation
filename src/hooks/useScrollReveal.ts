import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

/**
 * Gently reveals every `[data-reveal]` element inside `ref` as it scrolls into
 * view. Content is visible by default (no-JS / failed-animation safe) and is
 * only hidden right before the animation is armed.
 */
export function useScrollReveal(ref: RefObject<HTMLElement | null>, opts: { y?: number; stagger?: number; start?: string } = {}) {
  const { y = 26, stagger = 0.12, start = 'top 82%' } = opts;
  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('[data-reveal]', root);
      items.forEach((el) => {
        const delay = Number(el.dataset.revealDelay ?? 0);
        gsap.fromTo(
          el,
          { autoAlpha: 0, y, filter: 'blur(5px)' },
          {
            autoAlpha: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 1.5,
            delay: delay * stagger,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start, once: true },
          },
        );
      });
    }, root);
    return () => ctx.revert();
  }, [ref, y, stagger, start]);
}

/** Applies a scrubbed vertical drift to `[data-parallax="0.2"]` children. */
export function useParallax(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-parallax]', root).forEach((el) => {
        const speed = Number(el.dataset.parallax) || 0.15;
        gsap.fromTo(el, { yPercent: speed * 40 }, { yPercent: -speed * 40, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
      });
    }, root);
    return () => ctx.revert();
  }, [ref]);
}
