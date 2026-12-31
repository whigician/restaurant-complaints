import type { ReactNode } from 'react';
import { C } from './palette.ts';
import css from './Food.module.css';

/** Three wisps that travel up along their own curve. */
export function Steam({ x = 0, y = 0, scale = 1 }: { x?: number; y?: number; scale?: number }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      fill="none"
      stroke={C.white}
      strokeWidth="7"
      strokeLinecap="round"
      className={css.steam}
    >
      <path pathLength="1" d="M-26 8c-14-13 12-22 0-37s8-20 2-31" />
      <path pathLength="1" d="M0 2c-14-15 12-25 0-42s9-22 1-36" />
      <path pathLength="1" d="M26 8c-14-13 12-22 0-37s8-20 2-31" />
    </g>
  );
}

export function Snowflake({
  x,
  y,
  size = 1,
  color = C.white,
}: {
  x: number;
  y: number;
  size?: number;
  color?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <g className={css.flake} fill="none" stroke={color} strokeWidth="4.5" strokeLinecap="round">
        <path d="M0-20V20M-17.3-10 17.3 10M-17.3 10 17.3-10" />
        <path
          d="M-6-16 0-11l6-5M-6 16 0 11l6 5M-17-3l7-2.5-1.5-7.5M17 3l-7 2.5 1.5 7.5M-17 3l7 2.5-1.5 7.5M17-3l-7-2.5 1.5-7.5"
          strokeWidth="3.5"
        />
      </g>
    </g>
  );
}

interface PlateSideProps {
  hot: boolean;
  shadow?: boolean;
  /** Under a cover nobody can see whether it is hot or cold. */
  covered?: boolean;
}

/** Plate of chicken pasta seen from the side. (0, 0) is where it stands on the table. */
export function PlateSide({ hot, shadow = true, covered = false }: PlateSideProps) {
  return (
    <g>
      {shadow && <ellipse cy="2" rx="84" ry="13" fill={C.ink} opacity=".16" />}
      <g className={hot ? undefined : css.shiver}>
        <path d="M-82-12h164c-6 12-26 16-44 16h-76c-18 0-38-4-44-16z" fill={C.steel} />
        <ellipse cy="-12" rx="82" ry="13" fill={C.white} />
        <ellipse cy="-13" rx="62" ry="8" fill={hot ? C.butterPale : C.ice} />
        <g className={css.food}>
          <path d="M-54-14c-4-26 18-42 30-40 8-12 38-12 48 0 16-2 34 16 30 40-20 8-88 8-108 0z" fill={C.pastaDeep} />
          <g fill="none" strokeWidth="8" strokeLinecap="round">
            <path d="M-46-18c0-20 14-28 26-28M44-18c0-18-12-26-22-28" stroke={C.pastaLight} />
            <path d="M-32-14c-2-14 8-22 20-20s22 6 24 18M30-14c2-10-4-18-14-20" stroke={C.pasta} />
            <path d="M-14-12c0-8 10-12 18-8" stroke={C.pastaLight} />
          </g>
          <path
            d="M-26-46c-2-14 14-22 26-16 14-8 30 2 26 14 8 6 2 16-8 14-6 8-20 8-26 2-12 4-24-4-18-14z"
            fill={C.tomato}
          />
          <rect x="-20" y="-54" width="34" height="12" rx="6" fill="#D98B45" transform="rotate(-12 -4 -48)" />
          <rect
            x="-15"
            y="-51"
            width="24"
            height="6"
            rx="3"
            fill={hot ? '#F3C795' : C.blush}
            transform="rotate(-12 -4 -48)"
          />
          <path d="M12-58c2-14 16-18 24-16 0 10-8 20-24 16z" fill={C.leaf} />
        </g>
      </g>
      {!covered && hot && <Steam y={-72} scale={0.9} />}
      {!covered && !hot && (
        <>
          <Snowflake x={-52} y={-64} size={0.6} color={C.iceDeep} />
          <Snowflake x={56} y={-74} size={0.44} />
        </>
      )}
      {covered && <Cloche />}
    </g>
  );
}

/** The cover of a dish: polished steel. It fits on a PlateSide; its knob is at (0, -97). */
export function Cloche() {
  return (
    <g>
      <circle cy="-97" r="9.5" fill={C.steelDeep} />
      <circle cx="2" cy="-99" r="6" fill={C.white} />
      <path d="M-74-14c0-46 32-76 74-76s74 30 74 76z" fill="#C6D4DE" />
      <path d="M-74-14c0-46 32-76 74-76-32 8-49 34-50 76z" fill="#9FB4C2" />
      <path d="M-34-14c1-34 10-56 30-70-9 18-13 40-13 70z" fill="#E9F1F6" />
      <path d="M24-85c26 11 42 36 44 71H52c-2-30-10-54-28-71z" fill={C.white} />
      <path d="M58-60c8 11 15 26 16 46h-8c0-18-2-32-8-46z" fill="#FFD79A" />
      <rect x="-83" y="-20" width="166" height="11" rx="5.5" fill={C.steelDeep} />
      <path d="M-78-16.5H78" stroke={C.white} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

/** Sets a dish down on the table: it drops the last bit, squashes and settles. */
export function Landing({ delay, children }: { delay: number; children: ReactNode }) {
  return (
    <g className={css.landing} style={{ animationDelay: `${delay}s` }}>
      {children}
    </g>
  );
}

/** The free water. It slides over and the water needs a moment to calm down. */
export function Glass({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <g className={css.slide}>
        <ellipse cy="2" rx="24" ry="5" fill={C.ink} opacity=".16" />
        <path d="M-24-62h48l-6 62h-36z" fill={C.white} opacity=".55" />
        <path d="M-22-44h44L18-4c0 2-2 3-4 3h-28c-2 0-4-1-4-3z" fill="#7CCBE8" />
        <ellipse className={css.slosh} cy="-44" rx="22" ry="4" fill="#B4E4F5" />
        <path d="M-15-36l3 26" stroke={C.white} strokeWidth="4" strokeLinecap="round" />
      </g>
    </g>
  );
}

/** The bill, with the pasta crossed out in red. */
export function BillOnTable({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 4) rotate(-3)`}>
      <g className={css.unroll}>
        <path d="M-26-74h52v72l-6.5-5-6.5 5-6.5-5-6.5 5-6.5-5-6.5 5-6.5-5-6.5 5z" fill={C.white} />
        <path
          d="M-15-60h30M-15-46h18M9-46h6M-15-22h14M7-22h8"
          stroke={C.inkSoft}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path d="M-18-34h14M7-34h9" stroke={C.inkSoft} strokeWidth="4" strokeLinecap="round" />
      </g>
      <path
        className={css.strike}
        pathLength="1"
        d="M-23-31c10-5 16 1 25-3s13-2 21-3"
        fill="none"
        stroke={C.tomato}
        strokeWidth="5"
        strokeLinecap="round"
      />
    </g>
  );
}
