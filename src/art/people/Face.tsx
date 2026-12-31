import { useId, type ReactNode } from 'react';
import { C } from '../palette.ts';

const EYES = { near: 20, far: 0 };

interface FaceProps {
  /** Color of the nose. */
  line: string;
  overMouth?: ReactNode;
  overEyes?: ReactNode;
}

/**
 * A face around the point between the eyes, looking three quarters to the right.
 * Every part has a name, so the puppet can move it.
 */
export function Face({ line, overMouth, overEyes }: FaceProps) {
  const inside = useId();
  return (
    <g data-part="face">
      <g data-part="eyes">
        {Object.entries(EYES).map(([side, x]) => (
          <g key={side} transform={`translate(${x} 0)`}>
            <ellipse data-part={`${side}Eye`} rx="3.7" ry="4.9" fill={C.ink} />
            <circle data-part={`${side}Glint`} cx="1.2" cy="-1.7" r="1.25" fill={C.white} />
            <path
              data-part={`${side}Shut`}
              d="M-5 2.5C-3-3.5 3-3.5 5 2.5"
              fill="none"
              stroke={C.ink}
              strokeWidth="3.4"
              strokeLinecap="round"
            />
          </g>
        ))}
      </g>
      <g fill="none" stroke={C.ink} strokeWidth="4" strokeLinecap="round">
        <path data-part="farBrow" />
        <path data-part="nearBrow" />
      </g>
      <path
        d="M12 2l6 11h-7"
        fill="none"
        stroke={line}
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g transform="translate(10.5 20.5)">
        <clipPath id={inside}>
          <path data-part="mouth" />
        </clipPath>
        <g clipPath={`url(#${inside})`}>
          <rect x="-20" y="-14" width="40" height="44" fill={C.ink} />
          <ellipse data-part="tongue" rx="8" ry="6" fill={C.tomato} />
          <rect data-part="teeth" x="-20" width="40" fill={C.white} />
        </g>
        <path
          data-part="lips"
          fill="none"
          stroke={C.ink}
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      {overMouth && <g data-part="overMouth">{overMouth}</g>}
      {overEyes}
    </g>
  );
}
