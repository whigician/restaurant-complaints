import { useLayoutEffect, useRef, type RefObject } from 'react';

export type Parts = Record<string, SVGElement>;

/**
 * The moving parts of a drawing, by their data-part name. Things that change on every frame are
 * written to the drawing directly, so React only has to draw it once.
 */
export function useParts(root: RefObject<SVGElement | null>): RefObject<Parts> {
  const parts = useRef<Parts>({});
  useLayoutEffect(() => {
    const found = root.current?.querySelectorAll<SVGElement>('[data-part]') ?? [];
    parts.current = Object.fromEntries(Array.from(found, (part) => [part.dataset['part']!, part] as const));
  }, [root]);
  return parts;
}
