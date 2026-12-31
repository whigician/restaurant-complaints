import { useReducedMotion } from 'motion/react';
import { createContext, use, useCallback, useState, type ReactNode } from 'react';

/** When a place on the slide is free to see, on the page's own clock. 0 is the left edge, 1 the right. */
const CurtainContext = createContext<(x: number) => number>(() => 0);

/** `passes` tells after how many seconds the cloth over a new slide has passed a place. */
export function Curtain({ passes, children }: { passes: (x: number) => number; children: ReactNode }) {
  const [free] = useState(() => {
    const now = performance.now();
    return (x: number) => now + passes(x) * 1000;
  });
  return <CurtainContext value={free}>{children}</CurtainContext>;
}

/**
 * Entrances are choreographed per slide: `at(0)` is the first thing to arrive, `at(1)` the next, and
 * `x` is roughly where they stand, so that they arrive right behind the cloth.
 * On a slide that is already open the same component starts right away. With reduced motion nobody has
 * to wait their turn: everything is there at once.
 */
export function useEntrance(step = 0.07, x = 0.5): (order: number) => number {
  const free = use(CurtainContext);
  const still = useReducedMotion();
  const [wait] = useState(() => Math.max(0, (free(x) - performance.now()) / 1000));
  return useCallback((order: number) => (still ? 0 : wait + order * step), [still, wait, step]);
}
