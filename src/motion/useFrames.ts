import { useAnimationFrame, useReducedMotion } from 'motion/react';
import { useRef, type RefObject } from 'react';

/**
 * Calls `move` on every frame with the time and the time since the last frame, both in seconds.
 * It rests while the drawing is out of sight, and for people who prefer less motion.
 */
export function useFrames(root: RefObject<SVGElement | null>, move: (now: number, seconds: number) => void) {
  const still = useReducedMotion();
  const sight = useRef({ seen: true, checkAt: 0 });
  useAnimationFrame((time, delta) => {
    if (still) return;
    const now = time / 1000;
    if (now > sight.current.checkAt) {
      sight.current = { seen: root.current?.checkVisibility?.() ?? true, checkAt: now + 0.4 };
    }
    if (sight.current.seen) move(now, delta / 1000);
  });
}
