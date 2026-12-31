import type { Parts } from '../../motion/useParts.ts';
import { between } from './morph.ts';

/** How a drawing changes until the person looks straight at us. All of it goes by the names of its parts. */
export interface FrontView {
  /** Shapes seen from the side and from the front. */
  shapes: Record<string, readonly [side: string, front: string]>;
  /** How far a part moves on the way. */
  slides: Record<string, number>;
  /** What only shows from the side, such as the shade. */
  fades: readonly string[];
}

/** `front` goes from 0, the three-quarter view everybody is drawn in, to 1, the view from the front. */
export function drawFront(parts: Parts, { shapes, slides, fades }: FrontView, front: number): void {
  for (const [part, [side, ahead]] of Object.entries(shapes)) {
    parts[part]?.setAttribute('d', between(side, ahead, front));
  }
  for (const [part, way] of Object.entries(slides)) {
    parts[part]?.setAttribute('transform', `translate(${(way * front).toFixed(2)} 0)`);
  }
  for (const part of fades) parts[part]?.setAttribute('opacity', (1 - front).toFixed(2));
}
