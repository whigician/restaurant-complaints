import { useId, type ReactNode } from 'react';
import { Steam } from '../Food.tsx';
import { C } from '../palette.ts';
import css from './DiningRoom.module.css';
import { FLOOR } from './stage.ts';

/** As far as the widest slide goes, and then some. */
const FAR = 3000;

/** Two rows of every tile in perspective: far ones are narrow and flat. */
const TILES = (() => {
  const rows = [0, 22, 54, 100, 166];
  const [center, horizon, width] = [330, 190, 84];
  const at = (column: number, row: number) => {
    const depth = rows[row]!;
    return `${(center + (column * width * (horizon + depth)) / horizon).toFixed(1)} ${FLOOR + depth}`;
  };
  return rows
    .slice(1)
    .flatMap((_, row) =>
      Array.from({ length: 34 }, (_, index) => (index - 17) * 2 + (row % 2)).map(
        (column) => `M${at(column, row)}L${at(column + 1, row)} ${at(column + 1, row + 1)} ${at(column, row + 1)}z`,
      ),
    )
    .join('');
})();

export function Floor() {
  return (
    <>
      <path d={`M${-FAR} ${FLOOR}H${FAR}V${FLOOR + 900}H${-FAR}z`} className={css.floor} />
      <path d={TILES} className={css.tiles} />
      <path d={`M${-FAR} ${FLOOR - 18}H${FAR}v18H${-FAR}z`} className={css.skirting} />
      <path d={`M${-FAR} ${FLOOR - 3}H${FAR}v3H${-FAR}z`} fill={C.ink} opacity=".12" />
    </>
  );
}

/** The street at night. It is just as cold outside. */
export function NightWindow({ x, y }: { x: number; y: number }) {
  const glass = useId();
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-98 268V72a98 98 0 0 1 196 0v196z" fill={C.white} />
      <clipPath id={glass}>
        <path d="M-84 268V72a84 84 0 0 1 168 0v196z" />
      </clipPath>
      <g clipPath={`url(#${glass})`}>
        <path d="M-84-20H84V268H-84z" fill={C.duskDeep} />
        <circle cx="-34" cy="48" r="20" fill={C.butterPale} />
        <circle cx="-26" cy="43" r="18" fill={C.duskDeep} />
        <path d="M-84 268V186h30v-26l24-18 24 18v36H22v-54h40v126z" fill={C.night} />
        <path d="M-60 162l30-24 30 24-6 6-24-19-24 19zM18 138h48v9H18zM-84 182h30v7h-30z" fill={C.white} />
        <g fill={C.butter} className={css.lights}>
          <path d="M-38 176h15v18h-15zM30 164h9v12h-9zM46 164h9v12h-9zM30 188h9v12h-9zM-74 206h10v13h-10z" />
        </g>
        <g fill={C.white} className={css.snow}>
          <path d={SNOW} />
          <path d={SNOW} transform="translate(0 -290)" />
        </g>
      </g>
      <path d="M0-12V268M-84 118H84" stroke={C.white} strokeWidth="8" />
      <path d="M-116 266c0-9 14-10 22-8 14-9 38-9 50-2 16-8 46-8 60 1 18-9 44-7 56 0 14-4 44-4 44 9z" fill={C.white} />
      <path d="M-116 266H116v14H-116z" fill={C.white} />
      <path d="M-116 276H116v4H-116z" fill={C.iceMid} />
    </g>
  );
}

const flake = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

/** One screenful of snow. Two of them follow each other, so it never stops. */
const SNOW = [
  [-70, 20, 3],
  [-48, 118, 2.4],
  [-58, 214, 3.2],
  [-22, 66, 2.6],
  [-10, 172, 3.4],
  [-30, 262, 2.4],
  [12, 14, 3.2],
  [22, 108, 2.4],
  [8, 236, 2.8],
  [44, 52, 3.4],
  [54, 158, 2.6],
  [40, 208, 3],
  [74, 96, 2.8],
  [70, 268, 3.2],
]
  .map(([x, y, r]) => flake(x!, y!, r!))
  .join('');

/** The only warm place in the house: the kitchen, behind a hatch in the wall. (0, 0) is the middle of its counter. */
export function Hatch({ children }: { children: ReactNode }) {
  const id = useId();
  return (
    <>
      <radialGradient id={`${id}-glow`}>
        <stop offset=".3" stopColor="#FFF0D2" stopOpacity=".95" />
        <stop offset="1" stopColor="#FFF0D2" stopOpacity="0" />
      </radialGradient>
      <clipPath id={`${id}-hole`}>
        <rect x="-108" y="-196" width="216" height="198" rx="8" />
      </clipPath>
      <ellipse cy="-96" rx="250" ry="224" fill={`url(#${id}-glow)`} />
      <rect x="-121" y="-209" width="242" height="216" rx="16" fill={C.white} />
      <g clipPath={`url(#${id}-hole)`}>
        <rect x="-108" y="-196" width="216" height="200" fill="#FFB25F" />
        <path
          d="M-108-164H108M-108-132H108M-108-100H108M-108-68H108M-108-36H108M-84-196v32M-28-196v32M28-196v32M84-196v32M-56-164v32M0-164v32M56-164v32M-84-132v32M84-132v32M-56-100v32M56-100v32M-84-68v32M84-68v32"
          stroke="#FFC98A"
          strokeWidth="3"
        />
        <path d="M-108-172H108" stroke={C.ink} strokeWidth="5" />
        <Pan x={-84} />
        <Pan x={-54} small />
        <g transform="translate(76 -168)" className={css.ladle}>
          <path d="M0 0v52" stroke={C.steelDeep} strokeWidth="5" strokeLinecap="round" />
          <path d="M-12 50h24c0 10-5 15-12 15s-12-5-12-15z" fill={C.steelDeep} />
        </g>
        <g transform="translate(74 0)">
          <Steam y={-58} scale={0.62} />
          <path d="M-34-46h66v40c0 5-3 8-8 8h-50c-5 0-8-3-8-8z" fill={C.tomato} />
          <path d="M18-46h14v40c0 5-3 8-8 8H14c3-14 4-34 4-48z" fill={C.coral} />
          <path d="M-42-36h8M32-36h8" stroke={C.tomatoDeep} strokeWidth="7" strokeLinecap="round" />
          <rect x="-39" y="-52" width="76" height="9" rx="4.5" fill={C.tomatoDeep} />
        </g>
        {children}
      </g>
      <rect x="-138" y="-3" width="276" height="17" rx="6" fill={C.steel} />
      <path d="M-138 7H138c0 4-3 7-6 7h-264c-3 0-6-3-6-7z" fill={C.steelDeep} />
      <path d="M-124 14H124l-8 10h-232z" fill={C.ink} opacity=".1" />
    </>
  );
}

function Pan({ x, small }: { x: number; small?: boolean }) {
  return (
    <g transform={`translate(${x} -168) scale(${small ? 0.8 : 1})`} className={css.ladle}>
      <path d="M0 0v26" stroke={C.ink} strokeWidth="6" strokeLinecap="round" />
      <circle cy="42" r="17" fill="#A8512A" />
      <circle cy="42" r="12" fill="#D9793F" />
      <path d="M-7 37a9 9 0 0 1 7-5" stroke="#FFC98A" strokeWidth="3" strokeLinecap="round" fill="none" />
    </g>
  );
}
