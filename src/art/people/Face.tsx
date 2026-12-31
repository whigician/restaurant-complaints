import { useId, type ReactNode } from 'react';
import { C } from '../palette.ts';
import { EYES } from './drawFace.ts';

export interface FaceLook {
  /** Skin in the light, in the shade, and the darkest tone, for lines. */
  skin: string;
  skinShade: string;
  skinLine: string;
  blush: string;
  iris: string;
  brows: string;
  browWeight: number;
  /** Lipstick. Without it a mouth is a line. */
  lips?: string;
  lashes?: boolean;
  nose: ReactNode;
  /** Covers the cheeks, and leaves room for a mouth. */
  beard?: ReactNode;
  /** A mustache or freckles, which move with the mouth. */
  overMouth?: ReactNode;
  /** Glasses, which do not. */
  overEyes?: ReactNode;
}

/**
 * A face around the point between the eyes, looking three quarters to the right.
 * Every part has a name, so the puppet can move it.
 */
export function Face({ look }: { look: FaceLook }) {
  const id = useId();
  return (
    <g data-part="face">
      <radialGradient id={`${id}blush`}>
        <stop offset="0" stopColor={look.blush} stopOpacity=".62" />
        <stop offset="1" stopColor={look.blush} stopOpacity="0" />
      </radialGradient>
      <g data-part="cheeks" fill={`url(#${id}blush)`}>
        <ellipse cx="-14" cy="19" rx="14" ry="11" />
        <ellipse cx="32" cy="18" rx="10" ry="10" />
      </g>
      {look.beard}

      {(['far', 'near'] as const).map((side) => (
        <g key={side} transform={`translate(${EYES[side].x} 0)`}>
          <path
            data-part={`${side}Crease`}
            d={`M${-EYES[side].half - 0.5} -7C${-EYES[side].half + 3} -16 ${EYES[side].half - 3} -16 ${EYES[side].half + 0.5} -7`}
            fill="none"
            stroke={look.skinShade}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path data-part={`${side}White`} fill={C.white} />
          <clipPath id={`${id}${side}`}>
            <path data-part={`${side}Hole`} />
          </clipPath>
          <g clipPath={`url(#${id}${side})`}>
            <g data-part={`${side}Iris`}>
              <circle r={side === 'near' ? 6.1 : 6.6} fill={look.iris} />
              <circle r="3.9" fill={C.ink} />
              <circle cx="2" cy="-2.7" r="2.1" fill={C.white} />
              <circle cx="-2.4" cy="2.8" r="1" fill={C.white} opacity=".7" />
            </g>
          </g>
          <path
            data-part={`${side}Lid`}
            fill="none"
            stroke={C.ink}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {look.lashes && (
            <g data-part={`${side}Lashes`}>
              <path
                d={side === 'far' ? 'M-9-3l-6-3.4M-7.6-6.6l-4.4-5' : 'M7.6-3l5-3.4M6-6.8l3.4-5'}
                stroke={C.ink}
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </g>
          )}
        </g>
      ))}

      <g fill={look.brows} stroke={look.brows} strokeWidth="1.4" strokeLinejoin="round">
        <path data-part="farBrow" />
        <path data-part="nearBrow" />
      </g>

      <g data-part="lower">
        <g transform="translate(11.5 31)">
          <path
            data-part="chin"
            d="M-5 0Q0 2.6 5 0"
            fill="none"
            stroke={look.skinShade}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {look.lips && (
            <path data-part="lips" fill={look.lips} stroke={look.lips} strokeWidth="6" strokeLinejoin="round" />
          )}
          <clipPath id={`${id}mouth`}>
            <path data-part="mouth" />
          </clipPath>
          <g clipPath={`url(#${id}mouth)`}>
            <rect x="-22" y="-16" width="44" height="50" fill="#5A1626" />
            <ellipse data-part="tongue" rx="8" ry="6.5" fill="#F0685A" />
            <rect data-part="teeth" x="-22" width="44" fill={C.white} />
          </g>
          <path
            data-part="mouthLine"
            fill="none"
            stroke={look.lips ? '#7A1F30' : C.ink}
            strokeWidth={look.lips ? 2.2 : 3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        {look.overMouth && <g data-part="overMouth">{look.overMouth}</g>}
      </g>
      <g data-part="nose">{look.nose}</g>
      {look.overEyes}
    </g>
  );
}
