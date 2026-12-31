import { animate, useReducedMotion } from 'motion/react';
import { useLayoutEffect, useRef } from 'react';
import { settle } from './springs.ts';

export type Place = Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>;

/**
 * Things do not vanish in one place and appear in another here: they travel. Put the returned ref on
 * something new, and it arrives from where the old thing was.
 */
export function useArrival<T extends HTMLElement>(from: Place | null | undefined) {
  const element = useRef<T>(null);
  const still = useReducedMotion();
  // Only the place it had when this appeared counts.
  const start = useRef(from);

  useLayoutEffect(() => {
    const here = element.current?.getBoundingClientRect();
    if (!element.current || !here || !start.current || still) return;
    const { left, top, width, height } = start.current;
    const controls = animate(
      element.current,
      {
        x: [left + width / 2 - (here.left + here.width / 2), 0],
        y: [top + height / 2 - (here.top + here.height / 2), 0],
        scale: [Math.min(width / here.width, 1.6), 1],
      },
      settle,
    );
    return () => controls.stop();
  }, [still]);

  return element;
}
