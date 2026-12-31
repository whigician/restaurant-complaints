import { useAnimationFrame, useReducedMotion } from 'motion/react';
import { useRef, type RefObject } from 'react';
import { wordAt, type Voice } from '../../lib/voice.ts';

/** Follows the voice and makes the ticket of each word hop as it is heard. */
export function useReadAloud(rail: RefObject<HTMLElement | null>, order: readonly number[], heard: Voice | null) {
  const still = useReducedMotion();
  const last = useRef(-1);
  useAnimationFrame(() => {
    const word = heard ? wordAt(heard) : -1;
    if (word === last.current) return;
    last.current = word;
    if (word < 0 || still) return;
    rail.current
      ?.querySelector(`[data-word="${order[word]}"]`)
      ?.animate(
        [
          { translate: '0 0' },
          { translate: '0 0.7rem', offset: 0.3 },
          { translate: '0 -0.2rem', offset: 0.65 },
          { translate: '0 0' },
        ],
        { duration: 420, easing: 'ease-out' },
      );
  });
}
