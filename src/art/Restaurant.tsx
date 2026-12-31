import { useAnimationFrame, useReducedMotion } from 'motion/react';
import { useId, useRef, type ReactNode } from 'react';
import type { Voice } from '../lib/voice.ts';
import { useEntrance } from '../motion/Entrance.tsx';
import { ease } from '../motion/ease.ts';
import { Spring } from '../motion/spring.ts';
import { BillOnTable, Glass, Landing, PlateSide } from './Food.tsx';
import { C } from './palette.ts';
import { Customer, Waiter } from './people/Couple.tsx';
import type { CustomerStance, WaiterStance } from './people/poses.ts';
import css from './Restaurant.module.css';

type Shot = 'wide' | 'waiter' | 'customer' | 'plate';
export type Speaker = 'waiter' | 'customer';

/** One moment in the restaurant. The conversation moves the scene from each to the next. */
export interface SceneState {
  waiter: WaiterStance;
  customer: CustomerStance;
  /** Who has the plate. */
  plate: 'table' | 'waiter' | 'kitchen';
  hot?: boolean;
  /** The waiter is in the kitchen. */
  away?: boolean;
  drink?: boolean;
  bill?: boolean;
  /** What the camera looks at. */
  shot?: Shot;
}

/** Blue gingham, the lesson's recurring tablecloth. */
export function Gingham({ id, size = 40 }: { id: string; size?: number }) {
  return (
    <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
      <rect width={size} height={size} fill="#F6FCFE" />
      <rect width={size / 2} height={size} fill={C.iceDeep} opacity=".32" />
      <rect width={size} height={size / 2} fill={C.iceDeep} opacity=".32" />
    </pattern>
  );
}

function Lamp({ x, drop }: { x: number; drop: number }) {
  return (
    <g transform={`translate(${x} -40)`}>
      <g className={css.lamp} style={{ animationDelay: `${-x / 90}s` }}>
        <path d={`M-30 ${drop + 80}L-150 ${drop + 460}h300L30 ${drop + 80}z`} fill={C.butter} opacity=".09" />
        <path d={`M0 0V${drop + 40}`} stroke={C.ink} strokeWidth="4" />
        <path d={`M-46 ${drop + 80}c0-26 20-42 46-42s46 16 46 42z`} fill={C.tomato} />
        <path
          d={`M-30 ${drop + 70}c2-12 10-19 20-22`}
          stroke={C.coral}
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />
        <path d={`M-20 ${drop + 80}a20 14 0 0 0 40 0z`} fill={C.butterPale} />
      </g>
    </g>
  );
}

function Plant({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={css.leaves}>
        <path d="M0 0c-34-14-52-50-44-86C-12-78 6-42 0 0z" fill={C.basil} />
        <path d="M0 0C34-20 46-58 34-96 2-82-12-42 0 0z" fill={C.leaf} />
        <path d="M0 0c-10-36 0-76 10-104C28-74 26-30 0 0z" fill={C.basilDeep} />
      </g>
      <path d="M-28-6h56l-7 58h-42z" fill={C.white} />
      <path d="M-27 6h54" stroke={C.iceDeep} strokeWidth="6" />
    </g>
  );
}

/** The street at night. Lights go on and off in the houses. */
function Window({ x, children }: { x: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-74 300V152a74 74 0 0 1 148 0v148z" fill={C.white} />
      <path d="M-60 300V152a60 60 0 0 1 120 0v148z" fill={C.duskDeep} />
      {children}
      <path d="M0 92v208M-60 196H60" stroke={C.white} strokeWidth="7" />
      <path d="M-90 300H90v14H-90z" fill={C.white} />
    </g>
  );
}

function Room({ bare }: { bare?: boolean }) {
  return (
    <>
      <rect x="-200" y="-200" width="1360" height="600" fill={C.apricot} />
      <rect x="-200" y="300" width="1360" height="400" fill={C.apricotDeep} />
      <Window x={130}>
        <circle cx="26" cy="140" r="17" fill={C.butterPale} />
        <path d="M-60 300v-52h26v-24h30v40h20v-30h44v66z" fill={C.night} />
        <g fill={C.butter} className={css.lights}>
          <path d="M-26 236h7v8h-7zM-14 252h7v8h-7zM30 248h7v8h-7zM44 266h7v8h-7zM-52 262h7v8h-7z" />
        </g>
      </Window>
      <Window x={830}>
        <path d="M-60 300v-40h34v-34h28v44h22v-22h36v52z" fill={C.night} />
        <g fill={C.butter} className={css.lights}>
          <path d="M-18 238h7v8h-7zM-6 254h7v8h-7zM36 262h7v8h-7zM-50 272h7v8h-7z" />
        </g>
        <g fill={C.white} className={css.stars}>
          <circle cx="-34" cy="130" r="2.5" />
          <circle cx="22" cy="118" r="3" />
          <circle cx="40" cy="160" r="2" />
        </g>
      </Window>
      <g transform="translate(480 150)">
        <g className={css.frame} data-hidden={bare || undefined}>
          <rect x="-60" y="-64" width="120" height="104" rx="8" fill={C.white} />
          <rect x="-50" y="-54" width="100" height="84" rx="4" fill={C.ice} />
          <circle cy="-12" r="28" fill={C.white} />
          <circle cy="-12" r="17" fill={C.butter} />
          <circle cx="2" cy="-14" r="8" fill={C.tomato} />
          <path d="M-40-34v44M40-34v44" stroke={C.butterDeep} strokeWidth="5" strokeLinecap="round" />
        </g>
      </g>
    </>
  );
}

/** Where the camera points in each shot, and how close it is. */
const SHOTS: Record<Shot, readonly [x: number, y: number, zoom: number]> = {
  wide: [480, 270, 1],
  waiter: [436, 262, 1.13],
  customer: [524, 262, 1.13],
  plate: [496, 316, 1.24],
};

/** How far the waiter has to walk to be out of the picture. */
const KITCHEN = -520;

/** Seconds it takes to turn around. */
const TURN = 0.38;

interface RestaurantSceneProps extends SceneState {
  title: string;
  speaker?: Speaker | null;
  /** The line being spoken, for the lips. */
  voice?: Voice | null;
  /** Leave the wall between the two people empty, for a play button. */
  bare?: boolean;
}

/** The whole room, 16:9. The poster of the video, and the cartoon version of it. */
export function RestaurantScene({
  title,
  bare,
  speaker,
  voice,
  waiter,
  customer,
  plate,
  hot = false,
  away = false,
  drink,
  bill,
  shot = 'wide',
}: RestaurantSceneProps) {
  const cloth = useId();
  const at = useEntrance(0.07, 0.35);
  const still = useReducedMotion();
  const camera = useRef<SVGGElement>(null);
  const back = useRef<SVGGElement>(null);
  const walker = useRef<SVGGElement>(null);
  const springs = useRef({
    x: new Spring(480, 13, 7),
    y: new Spring(270, 13, 7),
    zoom: new Spring(1, 13, 7),
    walk: new Spring(0, 34, 9.6),
  });
  // He turns to the kitchen (0) before he goes, and comes back turned to the table (1).
  const turned = useRef(1);
  const view = useRef(1);
  const swing = useRef(0);

  useAnimationFrame((_, delta) => {
    const { x, y, zoom, walk } = springs.current;
    const [toX, toY, toZoom] = still ? SHOTS.wide : SHOTS[shot];
    const seconds = still ? 1 : delta / 1000;
    const [cx, cy, z] = [x, y, zoom].map((spring, index) => {
      const target = [toX, toY, toZoom][index]!;
      return still ? spring.jump(target) : spring.step(target, seconds);
    }) as [number, number, number];
    camera.current?.setAttribute(
      'transform',
      `translate(480 270) scale(${z.toFixed(4)}) translate(${(-cx).toFixed(2)} ${(-cy).toFixed(2)})`,
    );
    // The wall is further away, so it moves less.
    back.current?.setAttribute(
      'transform',
      `translate(${((cx - 480) * 0.35).toFixed(2)} ${((cy - 270) * 0.2).toFixed(2)})`,
    );

    // Out of sight he may be quicker.
    const share = seconds / (walk.value < KITCHEN * 0.7 ? TURN / 4 : TURN);
    turned.current = still ? 1 : Math.min(Math.max(turned.current + (away ? -share : share), 0), 1);
    view.current = ease(turned.current) * 2 - 1;

    const target = away && (still || turned.current < 0.3) ? KITCHEN : 0;
    const step = still ? walk.jump(target) : walk.step(target, seconds);
    const pace = Math.min(Math.abs(walk.speed) / 420, 1);
    swing.current = Math.sin(step / 46) * pace;
    const bob = -Math.abs(Math.sin(step / 46)) * 13 * pace;
    walker.current?.setAttribute(
      'transform',
      `translate(${(310 + step).toFixed(2)} ${(462 + bob).toFixed(2)}) rotate(${(walk.speed * 0.006).toFixed(2)}) scale(1.42)`,
    );
  });

  return (
    <svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" role="img" aria-label={title} className={css.scene}>
      <defs>
        <Gingham id={cloth} size={56} />
      </defs>
      <g ref={camera}>
        <g ref={back}>
          <Room bare={bare} />
          <Lamp x={300} drop={20} />
          <Lamp x={668} drop={-12} />
        </g>
        <Plant x={36} y={404} />
        <Plant x={930} y={398} />

        <g ref={walker} transform="translate(310 462) scale(1.42)">
          <Waiter
            stance={waiter}
            enter={at(3)}
            voice={speaker === 'waiter' ? (voice ?? true) : null}
            listening={speaker === 'customer'}
            swing={swing}
            view={view}
            holding={
              plate === 'waiter' && (
                <g transform="scale(.705)">
                  <PlateSide hot={hot} shadow={false} />
                </g>
              )
            }
          />
        </g>
        <g transform="translate(668 470) scale(1.42)">
          <Customer
            stance={customer}
            enter={at(5)}
            voice={speaker === 'customer' ? (voice ?? true) : null}
            listening={speaker === 'waiter'}
          />
        </g>

        <path d="M-200 444h1360v320H-200z" fill={`url(#${cloth})`} />
        <path d="M-200 444h1360v9H-200z" fill={C.white} />
        <g transform="translate(486 470)">
          {plate === 'table' && (
            // The first plate waits for the people. Later ones are put down by the waiter.
            <Landing delay={at(8)}>
              <PlateSide hot={hot} />
            </Landing>
          )}
          {drink && <Glass x={140} />}
          {bill && <BillOnTable x={-142} />}
        </g>
      </g>
    </svg>
  );
}

interface TableTalkProps extends SceneState {
  title: string;
  /** Which of the three panels it is in. */
  order: number;
  speaker?: Speaker | null;
  voice?: Voice | null;
}

/**
 * A tighter framing for the expression panels. Only the two people have to fit:
 * the cloth is drawn far past both sides, so the panel can be any width.
 */
export function TableTalk({ title, order, waiter, customer, speaker, voice, plate, hot = false }: TableTalkProps) {
  const cloth = useId();
  const at = useEntrance(0.07, (order + 0.5) / 3);
  return (
    <svg
      viewBox="0 0 400 252"
      preserveAspectRatio="xMidYMax meet"
      role="img"
      aria-label={title}
      className={`${css.scene} ${css.bleed}`}
    >
      <defs>
        <Gingham id={cloth} size={30} />
      </defs>
      <g transform="translate(112 222) scale(.81)">
        <Waiter
          stance={waiter}
          enter={at(3)}
          voice={speaker === 'waiter' ? (voice ?? true) : null}
          listening={speaker === 'customer'}
        />
      </g>
      <g transform="translate(296 226) scale(.81)">
        <Customer
          stance={customer}
          enter={at(4)}
          voice={speaker === 'customer' ? (voice ?? true) : null}
          listening={speaker === 'waiter'}
        />
      </g>
      <path d="M-600 210H1000v50H-600z" fill={`url(#${cloth})`} />
      <path d="M-600 210H1000v5H-600z" fill={C.white} />
      <g transform="translate(204 232) scale(.6)">{plate === 'table' && <PlateSide hot={hot} />}</g>
    </svg>
  );
}
