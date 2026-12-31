import { useCallback, type PointerEvent } from 'react';

/**
 * A card that leans towards the pointer. The handler only says where the pointer is, as --tx and --ty
 * from -1 to 1; the style sheet decides what to do with it.
 */
export function useTilt() {
  const onPointerMove = useCallback(({ currentTarget, clientX, clientY, pointerType }: PointerEvent<HTMLElement>) => {
    if (pointerType === 'touch') return;
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    currentTarget.style.setProperty('--tx', (((clientX - left) / width) * 2 - 1).toFixed(2));
    currentTarget.style.setProperty('--ty', (((clientY - top) / height) * 2 - 1).toFixed(2));
  }, []);
  const onPointerLeave = useCallback(({ currentTarget }: PointerEvent<HTMLElement>) => {
    currentTarget.style.setProperty('--tx', '0');
    currentTarget.style.setProperty('--ty', '0');
  }, []);
  return { onPointerMove, onPointerLeave };
}
