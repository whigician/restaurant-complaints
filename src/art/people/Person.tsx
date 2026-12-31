import { useCallback, useRef, type ReactNode } from 'react';
import { drawFace } from './drawFace.ts';
import { Face } from './Face.tsx';
import { Hand } from './Hand.tsx';
import type { Stance } from './poses.ts';
import { armPath, headAngle } from './rig.ts';
import { usePuppet, type Draw, type Life } from './usePuppet.ts';

/** Everything that makes one person look different from another. Drawn from the table up: y = 0 is its edge. */
export interface Look {
  /** Which way the other person is: 1 to the right, -1 to the left. */
  dir: 1 | -1;
  /** The point the head turns on. */
  neck: readonly [x: number, y: number];
  /** Where the face sits, as a transform. */
  face: string;
  /** Behind everything: long hair. */
  behind?: ReactNode;
  torso: ReactNode;
  head: ReactNode;
  hair?: ReactNode;
  /** Earrings and the like, hung from a point on the head. */
  dangling?: { at: readonly [x: number, y: number]; drawing: ReactNode };
  /** A mustache or a blush, which moves with the mouth. */
  overMouth?: ReactNode;
  /** Glasses, which do not. */
  overEyes?: ReactNode;
  skin: string;
  skinLine: string;
  arm: {
    shoulder: readonly [x: number, y: number];
    sleeve: string;
    edge: string;
    /** How much of the arm the sleeve covers, 0 to 1. */
    cuff: number;
  };
}

interface PersonProps extends Life {
  look: Look;
  stance: Stance;
  /** Something on the open palm of the near hand. */
  holding?: ReactNode;
}

const SIDES = [
  ['far', -1],
  ['near', 1],
] as const;

export function Person({ look, stance, holding, ...life }: PersonProps) {
  const root = useRef<SVGGElement>(null);
  const { dir, neck, arm } = look;

  const draw = useCallback<Draw>(
    (parts, at, breath, lids) => {
      const angle = headAngle(at);
      const about = `${neck[0]} ${neck[1]}`;
      const head = `translate(${(dir * (at.turn - 0.45) * 3).toFixed(2)} ${(at.nod - breath * 0.7).toFixed(2)}) rotate(${(dir * angle).toFixed(2)} ${about})`;
      const late = dir * (at.sway - angle);

      parts['body']!.setAttribute(
        'transform',
        `translate(0 ${(at.rise - breath * 0.9).toFixed(2)}) rotate(${(dir * at.lean).toFixed(2)} 0 12)`,
      );
      parts['head']!.setAttribute('transform', head);
      parts['behind']?.setAttribute('transform', `${head} rotate(${(late * 1.1).toFixed(2)} ${about})`);
      parts['hair']?.setAttribute(
        'transform',
        `translate(${(dir * (at.turn - 0.45) * 1.6 + late * 0.12).toFixed(2)} 0)`,
      );
      parts['dangling']?.setAttribute('transform', `rotate(${(late * 3.4 - dir * angle).toFixed(2)})`);

      for (const [side, sign] of SIDES) {
        const hand = { x: at[`${side}X`], y: at[`${side}Y`] };
        const path = armPath({ x: arm.shoulder[0] * sign, y: arm.shoulder[1] }, hand, sign);
        for (const layer of ['Edge', 'Skin', 'Sleeve']) parts[side + layer]!.setAttribute('d', path);
        parts[`${side}Hand`]!.setAttribute(
          'transform',
          `translate(${hand.x.toFixed(1)} ${hand.y.toFixed(1)}) rotate(${at[`${side}Turn`].toFixed(1)})`,
        );
      }
      drawFace(parts, at, lids);
    },
    [arm, dir, neck],
  );
  usePuppet(root, stance.pose, life, draw);

  return (
    <g ref={root}>
      <g data-part="body">
        {look.behind && <g data-part="behind">{look.behind}</g>}
        {look.torso}
        <g data-part="head">
          {look.head}
          {look.dangling && (
            <g transform={`translate(${look.dangling.at.join(' ')})`}>
              <g data-part="dangling">{look.dangling.drawing}</g>
            </g>
          )}
          {look.hair && <g data-part="hair">{look.hair}</g>}
          <g transform={look.face}>
            <Face line={look.skinLine} overMouth={look.overMouth} overEyes={look.overEyes} />
          </g>
        </g>
        {/* Arms are worked out as if the other person were always on the right. */}
        <g transform={dir < 0 ? 'scale(-1 1)' : undefined}>
          {SIDES.map(([side]) => (
            <g key={side}>
              <g fill="none" strokeLinecap="round">
                <path
                  data-part={`${side}Edge`}
                  stroke={arm.edge}
                  strokeWidth="38"
                  pathLength="1"
                  strokeDasharray={`${arm.cuff + 0.02} 2`}
                />
                <path data-part={`${side}Skin`} stroke={look.skin} strokeWidth="21" />
                <path
                  data-part={`${side}Sleeve`}
                  stroke={arm.sleeve}
                  strokeWidth="31"
                  pathLength="1"
                  strokeDasharray={`${arm.cuff} 2`}
                />
              </g>
              <g data-part={`${side}Hand`}>
                {stance[side] && <Hand shape={stance[side]} skin={look.skin} line={look.skinLine} />}
                {side === 'near' && holding}
              </g>
            </g>
          ))}
        </g>
      </g>
    </g>
  );
}
