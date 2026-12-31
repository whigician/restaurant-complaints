import type { Parts } from '../../motion/useParts.ts';
import { mouthPath, type Pose } from './rig.ts';

const set = (part: SVGElement | undefined, name: string, value: string | number) =>
  part?.setAttribute(name, typeof value === 'number' ? value.toFixed(2) : value);

/** Writes the face part of a pose into the drawing. */
export function drawFace(parts: Parts, at: Pose, lids: number): void {
  set(parts['face'], 'transform', `translate(${((at.turn - 0.45) * 7).toFixed(2)} ${(at.nod * 0.35).toFixed(2)})`);
  set(parts['eyes'], 'transform', `translate(${(at.lookX * 2.2).toFixed(2)} ${(at.lookY * 2).toFixed(2)})`);

  const open = Math.max(at.eyes * lids, 0.09);
  for (const side of ['near', 'far'] as const) {
    set(parts[`${side}Eye`], 'ry', 4.9 * open);
    set(parts[`${side}Eye`], 'cy', (1 - open) * 1.6);
    set(parts[`${side}Glint`], 'opacity', open > 0.55 ? 1 : 0);
    // Eyes closed on purpose are a soft arc. A blink just narrows them.
    set(parts[`${side}Eye`], 'opacity', at.eyes < 0.3 ? 0 : 1);
    set(parts[`${side}Shut`], 'opacity', at.eyes < 0.3 ? 1 : 0);
  }

  // Inner ends rise with worry and drop with anger; the outer ends do the opposite.
  const lift = -14.5 - at.brows * 4;
  const inner = lift - at.worry * 4.5;
  const outer = lift + at.worry * 4;
  const arch = -3 - Math.max(at.brows, 0) * 1.5;
  const brow = (from: number, to: number, start: number, end: number) =>
    `M${from} ${start.toFixed(1)}Q${(from + to) / 2} ${((start + end) / 2 + arch).toFixed(1)} ${to} ${end.toFixed(1)}`;
  set(parts['farBrow'], 'd', brow(-7.5, 5, outer, inner));
  set(parts['nearBrow'], 'd', brow(15, 27.5, inner, outer));

  const mouth = mouthPath(at);
  set(parts['mouth'], 'd', mouth.d);
  set(parts['lips'], 'd', mouth.d);
  set(parts['tongue'], 'cy', mouth.lower + 1.5);
  set(parts['tongue'], 'rx', mouth.half * 0.72);
  set(parts['teeth'], 'y', mouth.upper - 6);
  set(parts['teeth'], 'height', 8.5 + at.grin * 9);
  set(parts['overMouth'], 'transform', `translate(0 ${(-at.open * 1.6 - at.smile * 0.8).toFixed(2)})`);
}
