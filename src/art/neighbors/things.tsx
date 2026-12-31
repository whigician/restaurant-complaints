import { C } from '../palette.ts';
import css from './Neighbors.module.css';

/** Things that stand around in more than one flat. */

export function Note({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className={css.float} style={{ animationDelay: `${delay}s` }}>
        <ellipse cx="0" cy="16" rx="8" ry="6.5" transform="rotate(-18 0 16)" fill={C.white} />
        <path
          d="M7 14V-14c6 6 14 4 14 14"
          fill="none"
          stroke={C.white}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
}

export function WashingMachine({ on }: { on: boolean }) {
  return (
    <g className={on ? css.shake : undefined}>
      <rect x="-40" y="-96" width="80" height="96" rx="9" fill={C.white} />
      <path d="M-40-74h80v-13a9 9 0 0 0-9-9h-62a9 9 0 0 0-9 9z" fill={C.steel} />
      <circle cx="26" cy="-85" r="5.5" fill={on ? C.tomato : C.basil} />
      <rect x="-31" y="-89" width="28" height="8" rx="4" fill={C.steelDeep} />
      <circle cy="-38" r="29" fill={C.steelDeep} />
      <circle cy="-38" r="22" fill={on ? '#7CCBE8' : C.night} />
      {on && (
        <g className={css.spin} style={{ transformOrigin: '0 -38px' }}>
          <path d="M0-38m-18-4a18 18 0 0 1 30-12c-8 2-10 10-18 12s-8 2-12 0z" fill={C.tomato} />
          <path d="M0-38m16 6a18 18 0 0 1-28 10c8 0 10-10 16-12s8 0 12 2z" fill={C.butter} />
        </g>
      )}
      <path
        d="M-13-50a18 18 0 0 1 9-7"
        stroke={C.white}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
        opacity=".8"
      />
    </g>
  );
}

export function Clock({ x, y, hour }: { x: number; y: number; hour: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="15" fill={C.white} />
      <path d="M0 0V-10" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
      <path d="M0 0V-7" stroke={C.tomato} strokeWidth="3.5" strokeLinecap="round" transform={`rotate(${hour * 30})`} />
    </g>
  );
}

export function ShakeLines({ w = 58 }: { w?: number }) {
  return (
    <g fill="none" stroke={C.white} strokeWidth="5" strokeLinecap="round" className={css.buzz}>
      <path d={`M${-w}-76c-7 8 7 14 0 22s7 14 0 22`} />
      <path d={`M${w}-76c-7 8 7 14 0 22s7 14 0 22`} />
    </g>
  );
}
