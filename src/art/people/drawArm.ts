import type { Parts } from '../../motion/useParts.ts';
import { along, tube, type Curve } from './limb.ts';
import { armCurve, type Pose } from './rig.ts';

export interface ArmLook {
  shoulder: readonly [x: number, y: number];
  sleeve: string;
  shade: string;
  /** Folds and outline. */
  line: string;
  trim: string;
  /** How much of the arm the sleeve covers, 0 to 1. */
  cuff: number;
  width: number;
}

type Width = (t: number) => number;

/**
 * The shadow on the underside of a bent arm: to the left of the near one, to the right of the far one.
 * It is as deep as `depth`, and runs out at both ends. There is none inside a sharp elbow: the two
 * halves of the arm lie on top of each other there.
 */
function underside(curve: Curve, sign: 1 | -1, from: number, to: number, half: Width, depth: number): string {
  const room = Math.min(
    ...[0.3, 0.4, 0.5, 0.6, 0.7].map((t) => {
      const { radius } = along(curve, t);
      return radius * sign > 0 ? 1 : Math.min(1, Math.max(0, Math.abs(radius) / half(t) - 1));
    }),
  );
  const inner = (t: number) =>
    room * depth * Math.max(0, Math.sin((Math.PI * (t - from)) / (to - from))) ** 0.7 - half(t);
  return sign > 0 ? tube(curve, from, to, inner, half) : tube(curve, from, to, half, inner);
}

/**
 * Two folds on the inside of the elbow. They run out when the arm is stretched. A sleeve that is
 * rolled up to the elbow has its cuff there instead.
 */
function elbowFolds(curve: Curve, cuff: number, sleeve: Width): string {
  if (cuff < 0.6) return '';
  return [0.44, 0.54]
    .map((t, index) => {
      const { x, y, sideX, sideY, radius } = along(curve, Math.min(t, cuff - 0.1));
      const inside = Math.sign(radius);
      const depth = Math.max(0, 1 - Math.abs(radius) / 110) * (13 - index * 4);
      const from = sleeve(t) - 1;
      const point = (reach: number, drop: number) =>
        `${(x + sideX * inside * reach).toFixed(1)} ${(y + sideY * inside * reach + drop).toFixed(1)}`;
      // Where the bend is sharper than the sleeve is wide, its edge is not there to start from.
      return depth > 2 && Math.abs(radius) > sleeve(t) ? `M${point(from, 0)}L${point(from - depth, 2)}` : '';
    })
    .join('');
}

/** Writes one arm of a pose into the drawing: the sleeve, the bare part, the cuff and the hand. */
export function drawArm(parts: Parts, at: Pose, arm: ArmLook, side: 'near' | 'far', sign: 1 | -1): void {
  const hand = { x: at[`${side}X`], y: at[`${side}Y`] };
  const curve = armCurve({ x: arm.shoulder[0] * sign, y: arm.shoulder[1] }, hand, sign);
  const sleeve: Width = (t) => arm.width / 2 - 2.4 * t + 1.8 * Math.sin(Math.PI * t);
  const bare: Width = (t) => 11.4 - 2.6 * t;
  const set = (part: string, d: string) => parts[side + part]?.setAttribute('d', d);

  const shape = tube(curve, 0, arm.cuff, sleeve, sleeve, true);
  set('Outline', shape);
  set('Sleeve', shape);
  set('SleeveShade', underside(curve, sign, 0.02, arm.cuff, sleeve, 9));
  set('Folds', elbowFolds(curve, arm.cuff, sleeve));
  set('Skin', tube(curve, arm.cuff - 0.02, 1, bare, bare));
  set('SkinShade', underside(curve, sign, arm.cuff - 0.02, 1.02, bare, 6));

  const end = along(curve, arm.cuff);
  parts[`${side}Cuff`]!.setAttribute(
    'transform',
    `translate(${end.x.toFixed(1)} ${end.y.toFixed(1)}) rotate(${((Math.atan2(end.sideY, end.sideX) * 180) / Math.PI).toFixed(1)})`,
  );
  parts[`${side}Hand`]!.setAttribute(
    'transform',
    `translate(${hand.x.toFixed(1)} ${hand.y.toFixed(1)}) rotate(${at[`${side}Turn`].toFixed(1)}) scale(${sign * 1.12} 1.12)`,
  );
}
