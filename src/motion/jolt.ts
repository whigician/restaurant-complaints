import type { TargetAndTransition, Transition } from 'motion/react';

/** Everything on a table jumps when something heavy lands on it. Spread the result on a motion element. */
export function jolt(height: number, delay: number): { animate: TargetAndTransition; transition: Transition } {
  return {
    animate: { y: [0, -height, 0, -height * 0.28, 0], rotate: [0, height * 0.22, 0, 0, 0] },
    transition: {
      duration: 0.56,
      times: [0, 0.3, 0.58, 0.78, 1],
      ease: ['easeOut', 'easeIn', 'easeOut', 'easeIn'],
      delay,
    },
  };
}
