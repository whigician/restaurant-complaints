import { useCallback, useEffect, useRef, type RefObject } from 'react';

/** A point as somebody sees it: 0 is straight ahead, x 1 is far to the front, y 1 far down. */
export interface Sight {
  x: number;
  y: number;
}

/** Eyes do not go further than this. */
const LIMIT = 1.5;
const clamp = (value: number) => Math.max(-LIMIT, Math.min(LIMIT, value));

/** Milliseconds until somebody loses interest in a pointer that rests, and until a head is measured again. */
const PATIENCE = 1800;
const FRESH = 400;

/**
 * Living things are curious: they look at the pointer for a while whenever it moves. Returns a function
 * for the frame loop that tells where the pointer is, seen from the head of the drawing.
 */
export function useGaze(root: RefObject<SVGGElement | null>, curious: boolean): () => Sight | null {
  const pointer = useRef({ x: 0, y: 0, until: 0 });
  const head = useRef({ x: 0, y: 0, reach: 0, side: 1, until: 0 });

  useEffect(() => {
    if (!curious) return;
    const follow = ({ clientX, clientY }: PointerEvent) => {
      pointer.current = { x: clientX, y: clientY, until: performance.now() + PATIENCE };
    };
    window.addEventListener('pointermove', follow, { passive: true });
    window.addEventListener('pointerdown', follow, { passive: true });
    return () => {
      window.removeEventListener('pointermove', follow);
      window.removeEventListener('pointerdown', follow);
    };
  }, [curious]);

  return useCallback(() => {
    const now = performance.now();
    if (now > pointer.current.until) return null;
    if (now > head.current.until) {
      const drawing = root.current?.querySelector<SVGGElement>('[data-part="head"]');
      const box = drawing?.getBoundingClientRect();
      if (!drawing || !box?.height) return null;
      head.current = {
        x: box.left + box.width / 2,
        y: box.top + box.height / 2,
        reach: box.height * 0.8,
        // In a mirrored drawing the front is on the left.
        side: (drawing.getScreenCTM()?.a ?? 1) < 0 ? -1 : 1,
        until: now + FRESH,
      };
    }
    const { x, y, reach, side } = head.current;
    return { x: clamp(((pointer.current.x - x) / reach) * side), y: clamp((pointer.current.y - y) / reach) };
  }, [root]);
}
