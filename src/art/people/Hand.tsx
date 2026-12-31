import { C } from '../palette.ts';

export type HandShape = 'fist' | 'open' | 'flat' | 'point' | 'thumb' | 'pressed' | 'heart' | 'pad' | 'pen' | 'fork';

interface HandProps {
  shape: HandShape;
  skin: string;
  /** A darker skin tone, for the lines between fingers. */
  line: string;
}

/** One hand, wrist at (0, 0), fingers up, thumb on the left. Things it holds come with it. */
export function Hand({ shape, skin, line }: HandProps) {
  const crease = { stroke: line, strokeWidth: 2.5, strokeLinecap: 'round', fill: 'none' } as const;
  switch (shape) {
    case 'open':
      return (
        <g>
          <path
            d="M-10 0c-3-9-2-16-2-24 0-6 7.5-6 7.5 0v-9c0-6.5 8-6.5 8 0v2c0-6.5 7.5-6.5 7.5 0v5c1-5.5 7.5-5.5 7.5 1v13c0 9-4 15-9 17-8 3-17 1-19.5-5z"
            fill={skin}
          />
          <path d="M-9-7c-7-2-13-8-15-14-1-6 6-7 9-3l8 8z" fill={skin} />
          <path d="M-4.5-25v9M3.5-28v11M11-24v8" {...crease} />
        </g>
      );
    case 'flat':
      return (
        <g>
          <path
            d="M-9 5C-11-4-4-11 6-12l30-3c8-1 9 8 2 9l-9 1.5c7 .5 7 8 0 8.5-6 6-14 8-23 7-7 0-13-2-15-6z"
            fill={skin}
          />
          <path d="M4-11C8-20 16-24 22-22c5 2 3 8-1 9l-9 4z" fill={skin} />
          <path d="M17-4l14-1.5" {...crease} />
        </g>
      );
    case 'point':
      return (
        <g>
          <path d="M-11 2c-3-10-1-19 7-20 10-2 18 2 18 11 0 9-5 14-12 15-7 0-11-2-13-6z" fill={skin} />
          <path d="M-5-14v-19c0-7 9-7 9 0v18z" fill={skin} />
          <path d="M6-16v8M11-13v7" {...crease} />
        </g>
      );
    case 'thumb':
      return (
        <g>
          <path d="M-9 4c-5-10-3-22 4-23h12c9 0 12 6 11 13-1 9-7 14-14 14-6 0-11-1-13-4z" fill={skin} />
          <path d="M-7-14c-4-8-3-20-2-25 1-6 9-6 10 0 1 7 2 13 6 20z" fill={skin} />
          <path d="M6-12h11M6-5h10" {...crease} />
        </g>
      );
    case 'pressed':
      return (
        <g>
          <path d="M-12 2c-2-12 0-28 7-36 5-5 9-1 9 5 3-5 9-4 10 2 2 11 2 22-4 30-5 6-19 6-22-1z" fill={skin} />
          <path d="M3-29C1-19 0-10 1-1" {...crease} />
        </g>
      );
    case 'heart':
      return (
        <g transform="rotate(-62)">
          <path
            d="M-10 2c-2-10-1-18 0-25 1-6 7-6 7 0 0-8 8-8 8 0 1-6 8-5 8 1 1-4 6-3 6 2 0 9 0 16-4 21-6 7-20 8-25 1z"
            fill={skin}
          />
          <path d="M-3-24v11M5-23v10M12-20v8" {...crease} />
        </g>
      );
    case 'pad':
      return (
        <g>
          <g transform="translate(9 -14) rotate(-10)">
            <rect x="-22" y="-28" width="44" height="54" rx="5" fill={C.butter} />
            <path d="M-12-15h24M-12-5h24M-12 5h14" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
          </g>
          <path d="M-13-9c-5 3-6 11-2 16 5 5 15 5 21 0l5-6c4-5-1-8-5-6l-8 3z" fill={skin} />
        </g>
      );
    case 'pen':
      return (
        <g>
          <path d="M15-30L-17 12" stroke={C.tomato} strokeWidth="6" strokeLinecap="round" />
          <path d="M-14.5 8.5L-17 12" stroke={C.ink} strokeWidth="6" strokeLinecap="round" />
          <circle cx="1" cy="-6" r="12.5" fill={skin} />
          <path d="M-7-8h9M-6-2h9" {...crease} />
        </g>
      );
    case 'fork':
      return (
        <g>
          <path d="M-2 12L2-40" stroke={C.butterDeep} strokeWidth="5" strokeLinecap="round" />
          <path
            d="M-7-60v12c0 7 5 9 9 9s9-2 9-9v-12M2-60v14"
            transform="rotate(5 2 -40)"
            fill="none"
            stroke={C.butterDeep}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cy="-4" r="12.5" fill={skin} />
          <path d="M-8-7h9M-8-1h9" {...crease} />
        </g>
      );
    default:
      return (
        <g>
          <circle cy="-3" r="12.5" fill={skin} />
          <path d="M-4-12v7M3-12v7" {...crease} />
        </g>
      );
  }
}
