import { useAnimationFrame, useReducedMotion, type MotionValue } from 'motion/react';
import { useCallback, useRef } from 'react';

/** How quickly a ticket swings, how long it keeps swinging, and how much a jerk of the rail moves it. */
const GRAVITY = 62;
const FRICTION = 2.1;
const LENGTH = 330;
const FARTHEST = 0.5;

/**
 * Something that hangs from a rail. It is a real pendulum: when its hook speeds up or stops it swings
 * the other way, and it can be pushed. `hook` is the sideways movement of the point it hangs from.
 * Returns the ref for the hanging element, and a function that pushes it (in radians a second).
 */
export function useSwing<T extends HTMLElement>(hook: MotionValue<number>, lean = 0) {
  const target = useRef<T>(null);
  const still = useReducedMotion();
  const state = useRef({ angle: 0, speed: 0, pace: 0 });

  useAnimationFrame((_, delta) => {
    const now = state.current;
    const dt = Math.min(delta / 1000, 0.033);
    if (still || !target.current || dt === 0) return;
    const pace = hook.getVelocity();
    const jerk = Math.max(-26000, Math.min(26000, (pace - now.pace) / dt));
    now.pace = pace;
    now.speed += (-GRAVITY * Math.sin(now.angle) - FRICTION * now.speed - (jerk / LENGTH) * Math.cos(now.angle)) * dt;
    now.angle = Math.max(-FARTHEST, Math.min(FARTHEST, now.angle + now.speed * dt));
    target.current.style.rotate = `${((now.angle * 180) / Math.PI + lean).toFixed(2)}deg`;
  });

  const push = useCallback((speed: number) => {
    state.current.speed += speed;
  }, []);
  return [target, push] as const;
}
