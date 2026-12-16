/** Lightweight motion hooks: one-time reveals and scroll-linked drift. */
import { useEffect, useRef, useState } from 'react';
import { afterRitual } from './ritual';

/** Becomes true the first time the element enters the viewport, then stays true. */
export function useInView<T extends Element = HTMLDivElement>(rootMargin = '0px 0px -10% 0px') {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let cancel = () => {};
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          cancel = afterRitual(() => setVisible(true));
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancel();
    };
  }, [rootMargin]);

  return [ref, visible] as const;
}

/**
 * Moves an element gently as its parent passes through the viewport.
 * "y" and "x" are in pixels, "turn" in degrees. Off on small screens and when
 * the visitor prefers reduced motion.
 */
export function useScrollDrift<T extends HTMLElement | SVGElement = HTMLDivElement>(amount: number, mode: 'x' | 'y' | 'turn' = 'y') {
  const ref = useRef<T>(null);

  useEffect(() => {
    const node = ref.current;
    const host = node?.parentElement;
    if (!node || !host) return;
    const query = window.matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)');
    let frame = 0;

    const update = () => {
      frame = 0;
      const box = host.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      // 0 when centred in the viewport, -1 / 1 as it leaves at the top / bottom.
      const progress = (box.top + box.height / 2 - window.innerHeight / 2) / (window.innerHeight / 2 + box.height / 2);
      const value = (Math.max(-1, Math.min(1, progress)) * amount).toFixed(2);
      node.style.transform =
        mode === 'turn' ? `rotate(${value}deg)` : mode === 'x' ? `translate3d(${value}px,0,0)` : `translate3d(0,${-Number(value)}px,0)`;
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    const toggle = () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (query.matches) {
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        update();
      } else node.style.transform = '';
    };

    toggle();
    query.addEventListener('change', toggle);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      query.removeEventListener('change', toggle);
    };
  }, [amount, mode]);

  return ref;
}
