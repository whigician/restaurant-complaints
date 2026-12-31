import type { Parts } from '../../motion/useParts.ts';
import { mouthPath, type Pose } from './rig.ts';

/** Middle and half width of both eyes. The one that is further from us is a little narrower. */
export const EYES = {
  far: { x: -6, half: 9.2 },
  near: { x: 23.5, half: 7.8 },
} as const;

const set = (part: SVGElement | undefined, name: string, value: string | number) =>
  part?.setAttribute(name, typeof value === 'number' ? value.toFixed(2) : value);

const mix = (from: number, to: number, share: number) => from + (to - from) * share;

/** Height of the two control points that makes a lid pass through `middle`. The corners lie at 1. */
const bend = (middle: number) => ((middle - 0.25) / 0.75).toFixed(2);

/** Brows are thick at the nose and thin at the temple. */
function brow(
  inner: readonly [x: number, y: number],
  outer: readonly [x: number, y: number],
  arch: number,
  weight: number,
) {
  const [x, y] = [mix(inner[0], outer[0], 0.55), mix(inner[1], outer[1], 0.45) - arch];
  const half = weight / 2;
  return `M${inner[0]} ${(inner[1] - half).toFixed(1)}Q${x.toFixed(1)} ${(y - half).toFixed(1)} ${outer[0]} ${outer[1].toFixed(1)}Q${x.toFixed(1)} ${(y + half * 1.1).toFixed(1)} ${inner[0]} ${(inner[1] + half).toFixed(1)}Z`;
}

/** Where the middle of the face, the mouth and the nose lie in the three-quarter view. */
const MIDDLE = 8.75;
const MOUTH = 11.5;
const NOSE = 18;

/**
 * Writes the face part of a pose into the drawing. `lids` closes from 1 to 0 in a blink. `front` goes
 * from 0, the three-quarter view all faces are drawn in, to 1, where the face looks straight at us.
 */
export function drawFace(parts: Parts, at: Pose, lids: number, browWeight: number, front: number): void {
  const turned = at.turn - 0.45;
  set(
    parts['face'],
    'transform',
    `translate(${(turned * 8 - front * MIDDLE).toFixed(2)} ${(at.nod * 0.4).toFixed(2)})`,
  );
  // Seen from the front, a nose is narrow and in the middle.
  const slim = 1 - front * 0.6;
  const nose = turned * 5 + NOSE * (1 - slim) - front * (NOSE - MIDDLE);
  set(
    parts['nose'],
    'transform',
    `translate(${nose.toFixed(2)} ${(at.nod * 0.25).toFixed(2)}) scale(${slim.toFixed(3)} 1)`,
  );
  set(parts['lower'], 'transform', `translate(${(front * (MIDDLE - MOUTH)).toFixed(2)} 0)`);
  set(parts['ear'], 'transform', `translate(${(turned * -4).toFixed(2)} ${(at.nod * -0.2).toFixed(2)})`);

  // A smile pushes the cheeks up, and they push the lower lids.
  const cheer = Math.max(at.smile, 0);
  const open = Math.max(at.eyes, 0) * lids;
  // Eyes closed on purpose are happy arcs or heavy lids. In a blink they always close downwards.
  const shut = at.eyes < 0.4 ? mix(5, -5, Math.min(cheer * 1.3, 1)) : 5.5;
  // At rest the upper lid touches the iris. Only a surprise shows white above it.
  const upper = mix(shut, -8.3 - Math.max(at.brows, 0) * 2.2, open);
  const lower = mix(shut, 9.4 - cheer * 3.2, open);
  for (const side of ['far', 'near'] as const) {
    const w = mix(EYES[side].half, 8.5, front);
    const top = `M${-w} 1C${-w} ${bend(upper)} ${w} ${bend(upper)} ${w} 1`;
    const hole = `${top}C${w} ${bend(lower)} ${-w} ${bend(lower)} ${-w} 1Z`;
    set(parts[`${side}White`], 'd', hole);
    set(parts[`${side}Hole`], 'd', hole);
    set(parts[`${side}Lid`], 'd', top);
    set(parts[`${side}Crease`], 'transform', `translate(0 ${(upper + 9) * 0.45})`);
    set(parts[`${side}Lashes`], 'transform', `translate(0 ${((upper + 9) * 0.62).toFixed(2)})`);
    set(
      parts[`${side}Iris`],
      'transform',
      `translate(${(at.lookX * 3.1 - 0.4).toFixed(2)} ${(at.lookY * 3 - 0.4).toFixed(2)})`,
    );
    set(parts[`${side}Iris`], 'opacity', open > 0.12 ? 1 : 0);
  }

  // Inner ends rise with worry and drop with anger; the outer ends do the opposite.
  const lift = -20.5 - at.brows * 5;
  const inner = lift - at.worry * 5.5;
  const outer = lift + at.worry * 5 + 2;
  const arch = 4 + Math.max(at.brows, 0) * 2;
  set(parts['farBrow'], 'd', brow([2.5, inner], [-17.5, outer], arch, browWeight));
  set(parts['nearBrow'], 'd', brow([15.5, inner], [33, outer], arch, browWeight * 0.92));

  const mouth = mouthPath(at);
  for (const part of ['mouth', 'mouthLine', 'lips']) set(parts[part], 'd', mouth.d);
  set(parts['tongue'], 'cy', mouth.lower + 1.5);
  set(parts['tongue'], 'rx', mouth.half * 0.72);
  set(parts['teeth'], 'y', mouth.upper - 6);
  set(parts['teeth'], 'height', 9 + at.grin * 9);
  set(parts['chin'], 'transform', `translate(0 ${(mouth.lower * 0.9 + 9.5).toFixed(2)})`);
  set(parts['overMouth'], 'transform', `translate(0 ${(-at.open * 1.8 - at.smile * 0.9).toFixed(2)})`);
  set(parts['cheeks'], 'transform', `translate(0 ${(-cheer * 3.4).toFixed(2)})`);
  set(parts['cheeks'], 'opacity', 0.55 + cheer * 0.45);
}
