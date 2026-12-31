import { motion, useReducedMotion } from 'motion/react';
import { useId, type ReactNode } from 'react';
import { PlateSide, Snowflake } from '../Food.tsx';
import { C } from '../palette.ts';
import { Gingham } from '../Restaurant.tsx';
import css from './DiningRoom.module.css';
import { DISH, TABLE } from './stage.ts';

/** Half the width of the table top, half its height as we see it, and how far the cloth hangs down. */
const [WIDE, DEEP, DROP] = [204, 18, 174];
/** How far the cloth flares out on its way down. */
const FLARE = 24;
const FOLDS = 9;

/** The hem runs in waves, one for every fold, and a little lower in front. */
const hem = (lift = 0) => {
  const reach = WIDE + FLARE;
  const point = (index: number) => {
    const share = index / FOLDS;
    return [reach * (2 * share - 1), DROP - lift + 20 * Math.sin(Math.PI * share)] as const;
  };
  return Array.from({ length: FOLDS }, (_, index) => {
    const [x, y] = point(index + 1);
    const [before, top] = point(index);
    return `Q${((x + before) / 2).toFixed(1)} ${((y + top) / 2 + 17).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join('');
};

const CLOTH = `M${-WIDE} 0C${-WIDE - 2} 60 ${-WIDE - FLARE + 6} ${DROP - 50} ${-WIDE - FLARE} ${DROP}${hem()}C${WIDE + FLARE - 6} ${DROP - 50} ${WIDE + 2} 60 ${WIDE} 0z`;
const STRIPE = `M${-WIDE - FLARE + 1} ${DROP - 26}${hem(26)}`;

/** Soft shadows from the edge of the table down to the hem, wider at the bottom. */
const SHADOWS = Array.from({ length: FOLDS - 1 }, (_, index) => {
  const share = (index + 1) / FOLDS;
  const top = -WIDE * Math.cos(Math.PI * (0.08 + 0.84 * share));
  const low = -(WIDE + FLARE) * (1 - 2 * share);
  const end = DROP + 20 * Math.sin(Math.PI * share) + 2;
  return `M${top.toFixed(1)} 14C${(top + 1).toFixed(1)} 70 ${(low - 5).toFixed(1)} ${end - 60} ${(low - 13).toFixed(1)} ${(end + 6).toFixed(1)}L${low.toFixed(1)} ${end.toFixed(1)}C${(low + 3).toFixed(1)} ${end - 50} ${(top + 5).toFixed(1)} 80 ${top.toFixed(1)} 14z`;
}).join('');

/** `children` are what can be seen under the cloth. */
export function RoundTable({ children }: { children: ReactNode }) {
  const cloth = useId();
  return (
    <g transform={`translate(${TABLE.x} ${TABLE.y})`}>
      <defs>
        <Gingham id={cloth} size={46} />
        <clipPath id={`${cloth}-edge`}>
          <path d={CLOTH} />
        </clipPath>
      </defs>
      <ellipse cy={DROP + 34} rx={WIDE + 6} ry="17" fill={C.ink} opacity=".2" />
      {children}
      <path d={CLOTH} fill={`url(#${cloth})`} />
      <path d={SHADOWS} fill="#3F88B0" opacity=".26" />
      <path
        d={`M${-WIDE} 0C${-WIDE - 2} 60 ${-WIDE - FLARE + 6} ${DROP - 50} ${-WIDE - FLARE} ${DROP}Q${-WIDE - 4} ${DROP + 14} ${-WIDE + 24} ${DROP + 8}C${-WIDE + 22} 100 ${-WIDE + 20} 50 ${-WIDE + 14} 8z`}
        fill="#3F88B0"
        opacity=".2"
      />
      <path d={STRIPE} fill="none" stroke={C.white} strokeWidth="9" clipPath={`url(#${cloth}-edge)`} />
      <ellipse rx={WIDE} ry={DEEP} fill="#F6FCFE" />
      <ellipse rx={WIDE} ry={DEEP} fill={C.iceMid} opacity=".28" />
      <path
        d={`M${-WIDE} 0A${WIDE} ${DEEP} 0 0 0 ${WIDE} 0`}
        fill="none"
        stroke={C.white}
        strokeWidth="5"
        strokeLinecap="round"
      />
    </g>
  );
}

/** Bent wood, behind the customer. */
export function Chair({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="none" strokeLinecap="round">
      <path d="M-66 40C-72-60-62-140 6-140S84-60 78 40" stroke="#7A3B33" strokeWidth="14" />
      <path d="M-34 40C-38-40-28-104 6-104S50-40 46 40" stroke="#7A3B33" strokeWidth="9" />
      <path d="M20-139C74-134 82-60 78 40" stroke="#A8584A" strokeWidth="5" />
    </g>
  );
}

/** Her shoe, under the hem. It taps while she waits. */
export function Shoe({ x, y, tapping }: { x: number; y: number; tapping: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="-4" cy="3" rx="34" ry="5" fill={C.ink} opacity=".2" />
      <g className={tapping ? css.tap : undefined}>
        <path d="M10-8C12-24 12-38 14-60h20C32-38 32-22 30-6z" fill="#E39A78" />
        <path
          d="M34 0C36-12 34-18 30-20 24-10 14-8 8-14-2-12-18-12-28-6-34-2-33 3-28 3H16L20-3 24 3h9z"
          fill={C.tomato}
        />
        <path d="M-26-5C-18-9-8-10 0-10" stroke={C.coral} strokeWidth="3" strokeLinecap="round" fill="none" />
      </g>
    </g>
  );
}

interface DishProps {
  hot: boolean;
  covered: boolean;
  /** Goes up when somebody touches it. */
  touched: number;
}

/** The dish on the table. It lets off some more steam, or cold, whenever it is touched. */
export function Dish({ hot, covered, touched }: DishProps) {
  return (
    <g transform={`translate(${DISH.x} ${DISH.y}) scale(${DISH.size})`}>
      <PlateSide hot={hot} covered={covered} />
      {!covered && <Puff key={touched} hot={hot} />}
    </g>
  );
}

const CLOUDS = [
  { x: -96, y: -58, r: 26 },
  { x: -52, y: -112, r: 32 },
  { x: 14, y: -138, r: 36 },
  { x: 70, y: -104, r: 30 },
  { x: 106, y: -52, r: 24 },
];
const FLAKES = [
  { x: -128, y: -96, size: 0.7 },
  { x: -70, y: -168, size: 0.95 },
  { x: 8, y: -196, size: 0.75 },
  { x: 84, y: -160, size: 0.9 },
  { x: 142, y: -92, size: 0.65 },
];

/** What was waiting under the cover. Steam rises. Cold spreads out, and falls to the table as snow. */
function Puff({ hot }: { hot: boolean }) {
  const still = useReducedMotion();
  if (still) return null;
  return (
    <g>
      {CLOUDS.map(({ x, y, r }) => (
        <motion.circle
          key={x}
          r={r}
          fill={hot ? C.white : C.icePale}
          initial={{ x: 0, y: -30, scale: 0.2, opacity: 0.95 }}
          animate={{
            x: hot ? x * 0.7 : x,
            y: hot ? y * 1.7 : y,
            scale: [0.2, 1, 1.25],
            opacity: [0.95, 0.8, 0],
          }}
          transition={{ duration: hot ? 1.4 : 0.95, ease: 'easeOut' }}
        />
      ))}
      {!hot &&
        FLAKES.map(({ x, y, size }) => (
          <motion.g
            key={x}
            initial={{ x: 0, y: -34, opacity: 1, rotate: 0 }}
            animate={{ x: [0, x, x * 1.12], y: [-34, y, 4], opacity: [1, 1, 0], rotate: x }}
            transition={{ duration: 3.4, times: [0, 0.18, 1], ease: ['easeOut', 'easeIn'] }}
          >
            <Snowflake x={0} y={0} size={size} />
          </motion.g>
        ))}
    </g>
  );
}
