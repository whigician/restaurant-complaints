import { useEffect, useRef } from 'react';
import type { Pull } from './clothShape.ts';

interface Press {
  x: number;
  y: number;
  at: number;
}

/** Where and when the learner last pressed. */
export function useLastPress() {
  const press = useRef<Press>({ x: 0, y: 0, at: -Infinity });
  useEffect(() => {
    const remember = (event: PointerEvent) => {
      press.current = { x: event.clientX, y: event.clientY, at: performance.now() };
    };
    window.addEventListener('pointerdown', remember, true);
    return () => window.removeEventListener('pointerdown', remember, true);
  }, []);
  return press;
}

/** The cloth is pulled from where the learner just pressed, or from the middle when a key was used. */
export function pullFrom(stage: HTMLElement, press: Press, forward: boolean): Pull {
  const { top, width, height } = stage.getBoundingClientRect();
  const fresh = performance.now() - press.at < 900;
  const y = fresh ? Math.min(Math.max(press.y - top, height * 0.12), height * 0.88) : height / 2;
  return { forward, y, width, height };
}
