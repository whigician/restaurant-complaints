import { useCallback, useRef, type ReactNode } from 'react';
import { drawArm, type ArmLook } from './drawArm.ts';
import { drawFace } from './drawFace.ts';
import { drawFront, type FrontView } from './drawFront.ts';
import { Face, type FaceLook } from './Face.tsx';
import { Hand } from './Hand.tsx';
import type { Stance } from './poses.ts';
import { headAngle } from './rig.ts';
import { usePuppet, type Draw, type Life } from './usePuppet.ts';

/**
 * Everything that makes one person look different from another. All of them are drawn looking to the
 * right, from the table up: y = 0 is its edge. The lamp hangs over the table, so the right-hand side
 * is in the light.
 */
export interface Look extends FaceLook {
  /** The point between the eyes. Head and hair are drawn around it. */
  eyes: readonly [x: number, y: number];
  /** The point the head turns on. */
  neck: readonly [x: number, y: number];
  /** Behind everything: long hair. */
  behind?: ReactNode;
  torso: ReactNode;
  ear?: ReactNode;
  head: ReactNode;
  hair?: ReactNode;
  /** Earrings and the like, hung from a point on the head. */
  dangling?: { at: readonly [x: number, y: number]; drawing: ReactNode };
  nails?: string;
  /** For somebody who turns around. Without it, a person can only look to the side. */
  front?: FrontView;
  arm: ArmLook;
}

interface PersonProps extends Life {
  look: Look;
  stance: Stance;
  facing?: 'right' | 'left';
  /** Something on the near hand, or between both. */
  holding?: ReactNode;
  /** Something that hangs from it. */
  gripping?: ReactNode;
}

const SIDES = [
  ['far', -1],
  ['near', 1],
] as const;

export function Person({ look, stance, facing = 'right', holding, gripping, ...life }: PersonProps) {
  const root = useRef<SVGGElement>(null);
  const { eyes, neck, arm, browWeight, front } = look;
  const seen = useRef(1);

  const draw = useCallback<Draw>(
    (parts, at, breath, lids, view) => {
      const mirror = view < 0 ? -1 : 1;
      const away = 1 - Math.abs(view);
      const angle = headAngle(at);
      const turned = at.turn - 0.45;
      const about = `${neck[0]} ${neck[1]}`;
      const head = `translate(${(turned * 3 - away * eyes[0]).toFixed(2)} ${(at.nod - breath * 0.7).toFixed(2)}) rotate(${angle.toFixed(2)} ${about})`;
      const late = at.sway - angle;

      parts['body']!.setAttribute(
        'transform',
        `scale(${mirror} 1) translate(0 ${(at.rise - breath * 0.9).toFixed(2)}) rotate(${at.lean.toFixed(2)} 0 12)`,
      );
      parts['head']!.setAttribute('transform', head);
      parts['behind']?.setAttribute('transform', `${head} rotate(${(late * 1.1).toFixed(2)} ${about})`);
      parts['hair']?.setAttribute(
        'transform',
        `translate(${(turned * 1.6 + late * 0.14).toFixed(2)} 0) skewX(${(late * -0.35).toFixed(2)})`,
      );
      parts['dangling']?.setAttribute('transform', `rotate(${(late * 3.4 - angle).toFixed(2)})`);

      for (const [side, sign] of SIDES) drawArm(parts, at, arm, side, sign);
      // What they carry lies on one hand or between both. It is never mirrored: the lamp stays where it is.
      const middle = (near: number, far: number) => (near + ((far - near) / 2) * at.both).toFixed(1);
      parts['held']!.setAttribute(
        'transform',
        `translate(${middle(at.nearX, at.farX)} ${middle(at.nearY, at.farY)}) rotate(${(at.nearTurn * (1 - at.both)).toFixed(1)}) scale(1.12) translate(${(at.palm * 20).toFixed(1)} ${(at.palm * 8 - 21).toFixed(1)}) scale(${mirror} 1)`,
      );
      if (front && view !== seen.current) {
        seen.current = view;
        drawFront(parts, front, away);
      }
      drawFace(parts, at, lids, browWeight, away);
    },
    [arm, browWeight, eyes, front, neck],
  );
  usePuppet(root, stance.pose, life, draw);

  return (
    <g ref={root} transform={facing === 'left' ? 'scale(-1 1)' : undefined}>
      <g data-part="body">
        {look.behind && (
          <g data-part="behind">
            <g transform={`translate(${look.eyes.join(' ')})`}>{look.behind}</g>
          </g>
        )}
        {look.torso}
        <g data-part="head">
          <g transform={`translate(${look.eyes.join(' ')})`}>
            {look.ear && <g data-part="ear">{look.ear}</g>}
            {look.head}
            {look.dangling && (
              <g transform={`translate(${look.dangling.at.join(' ')})`}>
                <g data-part="dangling">{look.dangling.drawing}</g>
              </g>
            )}
            <Face look={look} />
            {look.hair && <g data-part="hair">{look.hair}</g>}
          </g>
        </g>
        {SIDES.map(([side]) => (
          <g key={side}>
            {/* The outline lies under the sleeve, so only its outer half shows. */}
            <path data-part={`${side}Outline`} stroke={arm.line} strokeWidth="4" strokeLinejoin="round" fill="none" />
            <path data-part={`${side}Sleeve`} fill={arm.sleeve} />
            <path data-part={`${side}SleeveShade`} fill={arm.shade} />
            <path
              data-part={`${side}Folds`}
              stroke={arm.line}
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
              opacity=".8"
            />
            <path data-part={`${side}Skin`} fill={look.skin} />
            <path data-part={`${side}SkinShade`} fill={look.skinShade} opacity=".55" />
            <g data-part={`${side}Cuff`}>
              <rect
                x={-arm.width / 2 - 1}
                y="-6.5"
                width={arm.width + 2}
                height="13"
                rx="4.5"
                fill={arm.trim}
                stroke={arm.line}
                strokeWidth="2"
              />
            </g>
            <g data-part={`${side}Hand`}>
              {side === 'near' && gripping}
              {stance[side] && (
                <Hand
                  shape={stance[side]}
                  skin={look.skin}
                  shade={look.skinShade}
                  line={look.skinLine}
                  nails={look.nails}
                />
              )}
            </g>
          </g>
        ))}
        <g data-part="held">{holding}</g>
      </g>
    </g>
  );
}
