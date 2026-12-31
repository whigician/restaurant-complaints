import { useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { BarkingDog, SleepingDog } from '../animals/Dog.tsx';
import { C } from '../palette.ts';
import { HER_LOOK, HIS_LOOK } from '../people/looks/friends.tsx';
import { WILSON_LOOK } from '../people/looks/wilson.tsx';
import { Person } from '../people/Person.tsx';
import type { Stance } from '../people/poses.ts';
import { REST } from '../people/rig.ts';
import { Clock, ShakeLines, WashingMachine } from './things.tsx';
import css from './Neighbors.module.css';

/** What is behind each window: the trouble, and the same room once it is quiet. */

const NIGHT = '#46589E';

/** One arm up, then the other. */
const dance = (side: 'near' | 'far'): Stance => {
  const other = side === 'near' ? 'far' : 'near';
  const sign = side === 'near' ? 1 : -1;
  return {
    pose: {
      ...REST,
      lean: -7 * sign,
      tilt: -8 * sign,
      rise: -10,
      turn: 0.1,
      smile: 1,
      grin: 0.8,
      brows: 0.9,
      eyes: side === 'near' ? 1 : 0.1,
      ...({ [`${side}X`]: 72 * sign, [`${side}Y`]: -146, [`${side}Turn`]: 14 * sign } as object),
      ...({ [`${other}X`]: -84 * sign, [`${other}Y`]: -50, [`${other}Turn`]: -34 * sign } as object),
    },
    near: 'open',
    far: 'open',
  };
};
const DANCE = [dance('near'), dance('far')] as const;

const COZY: Stance = { pose: { ...REST, eyes: 0.1, smile: 0.9, tilt: 7, nearX: 70, nearY: 40, farX: -70, farY: 40 } };

/** Switches on every beat of the music. */
function useBeat(milliseconds: number) {
  const still = useReducedMotion();
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    if (still) return;
    const clock = setInterval(() => setBeat((now) => 1 - now), milliseconds);
    return () => clearInterval(clock);
  }, [milliseconds, still]);
  return beat as 0 | 1;
}

function Party() {
  const beat = useBeat(460);
  return (
    <g>
      <rect width="150" height="118" fill="#5B2E91" />
      <g className={css.lights}>
        <path d="M75 0L10 118h44z" fill={C.butter} opacity=".5" />
        <path d="M75 0l-8 118h42z" fill={C.coral} opacity=".5" />
        <path d="M75 0l54 118h40z" fill={C.ice} opacity=".45" />
      </g>
      <g className={css.thump}>
        <rect x="3" y="40" width="34" height="80" rx="6" fill={C.ink} />
        <circle cx="20" cy="60" r="8.5" fill={C.coral} />
        <circle cx="20" cy="92" r="13" fill={C.coral} />
        <circle cx="20" cy="92" r="5.5" fill={C.ink} />
      </g>
      <g transform="translate(64 128) scale(.43)">
        <Person look={HIS_LOOK} stance={DANCE[beat]} />
      </g>
      <g transform="translate(116 132) scale(.41)">
        <Person look={HER_LOOK} stance={DANCE[beat]} facing="left" />
      </g>
      <path d="M90 0v8" stroke={C.white} strokeWidth="2.5" />
      <circle cx="90" cy="16" r="9.5" fill={C.white} />
      <path
        d="M80.5 16h19M90 6.5v19M82.5 10.5c5 3.5 10 3.5 15 0M82.5 21.5c5-3.5 10-3.5 15 0"
        stroke={C.steelDeep}
        strokeWidth="1.6"
        fill="none"
      />
    </g>
  );
}

export function MusicRoom({ calm }: { calm: boolean }) {
  if (!calm) return <Party />;
  return (
    <g>
      <rect width="150" height="118" fill={NIGHT} />
      <path d="M128 118V44" stroke={C.ink} strokeWidth="4" />
      <path d="M112 46l8-24h18l8 24z" fill={C.butter} />
      <path d="M100 118l14-70h30l16 70z" fill={C.butter} opacity=".2" />
      <g transform="translate(44 124) scale(.42)">
        <Person look={HIS_LOOK} stance={COZY} />
      </g>
      <g transform="translate(92 124) scale(.4)">
        <Person look={HER_LOOK} stance={COZY} facing="left" />
      </g>
      <path d="M2 118V86a9 9 0 0 1 18 0v8h96v-8a9 9 0 0 1 18 0v32z" fill={C.tomato} />
      <path d="M20 94h96v7H20z" fill={C.tomatoDeep} />
    </g>
  );
}

export function DogRoom({ calm, fuss }: { calm: boolean; fuss: number }) {
  if (!calm) {
    return (
      <g>
        <rect width="150" height="118" fill="#FFE19A" />
        <path d="M14 0v118M44 0v118M74 0v118M104 0v118M134 0v118" stroke={C.butter} strokeWidth="9" opacity=".55" />
        <g transform="translate(94 113) scale(-.55 .55)">
          <BarkingDog fuss={fuss} />
        </g>
      </g>
    );
  }
  return (
    <g>
      <rect width="150" height="118" fill={NIGHT} />
      <circle cx="122" cy="26" r="12" fill={C.butterPale} />
      <circle cx="127" cy="22" r="11" fill={NIGHT} />
      <g transform="translate(76 108) scale(.62)">
        <SleepingDog />
      </g>
      <g
        fill="none"
        stroke={C.white}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={css.snooze}
      >
        <path d="M112 50h10l-10 11h10M88 22h13L88 37h13" />
      </g>
    </g>
  );
}

export function SmellRoom({ calm }: { calm: boolean }) {
  return (
    <g>
      <rect width="150" height="118" fill={calm ? C.icePale : '#DDE4A2'} />
      <rect y="100" width="150" height="18" fill={calm ? C.ice : '#BFC777'} />
      {calm ? (
        <g>
          <path d="M44 44h58l-6 66H50z" fill={C.steelDeep} />
          <path d="M59 56l3 42M73 56v42M87 56l-3 42" stroke={C.steel} strokeWidth="5" strokeLinecap="round" />
          <rect x="38" y="34" width="70" height="12" rx="6" fill={C.inkSoft} />
          <rect x="64" y="26" width="18" height="10" rx="5" fill={C.inkSoft} />
          <g transform="translate(126 104)">
            <path d="M0-14v-24" stroke={C.basil} strokeWidth="4" />
            <circle cx="0" cy="-48" r="6" fill={C.butter} />
            <g fill={C.coral}>
              <circle cx="0" cy="-58" r="6" />
              <circle cx="10" cy="-50" r="6" />
              <circle cx="6" cy="-40" r="6" />
              <circle cx="-6" cy="-40" r="6" />
              <circle cx="-10" cy="-50" r="6" />
            </g>
            <circle cx="0" cy="-48" r="5" fill={C.butter} />
            <path d="M-12-14h24l-4 18H-8z" fill={C.tomato} />
          </g>
          <path d="M20 24v14M13 31h14M30 52v10M25 57h10" stroke={C.iceDeep} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <path d="M50 58c-8-18 4-28 18-26 10-10 34-4 34 12 12 4 10 18 2 22z" fill={C.ink} />
          <path d="M66 34c4 6 12 6 16 0" stroke={C.inkSoft} strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M44 56h62l-6 54H50z" fill={C.steelDeep} />
          <path d="M60 66l3 34M75 66v34M90 66l-3 34" stroke={C.steel} strokeWidth="5" strokeLinecap="round" />
          <rect x="24" y="96" width="74" height="12" rx="6" fill={C.inkSoft} transform="rotate(-70 34 102)" />
          <Fly x={40} y={28} />
          <Fly x={112} y={22} delay={-0.9} />
          <Fly x={124} y={54} delay={-1.7} />
        </g>
      )}
    </g>
  );
}

/** Every bin finds its flies. */
function Fly({ x, y, delay = 0 }: { x: number; y: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={css.fly} style={{ animationDelay: `${delay}s` }}>
        <g className={css.wings}>
          <ellipse cx="-3" cy="-4" rx="2.6" ry="4.6" transform="rotate(-28 -3 -4)" fill={C.white} />
          <ellipse cx="3" cy="-4" rx="2.6" ry="4.6" transform="rotate(28 3 -4)" fill={C.white} />
        </g>
        <ellipse rx="4" ry="3" fill={C.ink} />
      </g>
    </g>
  );
}

export function LaundryRoom({ calm }: { calm: boolean }) {
  return (
    <g>
      <rect width="150" height="118" fill={calm ? '#FFE9B0' : '#3E4C97'} />
      <rect y="108" width="150" height="10" fill={calm ? C.butterDeep : C.night} />
      <Clock x={26} y={26} hour={calm ? 7 : 10} />
      <g transform="translate(78 112)">
        <WashingMachine on={!calm} />
        {!calm && <ShakeLines w={54} />}
      </g>
      {calm ? (
        <g transform="translate(130 110)">
          <path d="M-14-24h28l-4 24h-20z" fill={C.apricotDeep} />
          <path d="M-14-24c0-10 10-12 14-8 6-4 14 0 14 8z" fill={C.ice} />
        </g>
      ) : (
        <g fill={C.ice}>
          <circle cx="116" cy="20" r="6" className={css.float} />
          <circle cx="132" cy="38" r="4" className={css.float} style={{ animationDelay: '-.7s' }} />
          <circle cx="52" cy="14" r="4" className={css.float} style={{ animationDelay: '-1.2s' }} />
        </g>
      )}
    </g>
  );
}

/** Hands on both ears. It does not help. */
const SUFFERING: Stance = {
  pose: {
    ...REST,
    turn: 0.2,
    nod: 5,
    brows: -0.4,
    worry: 0.9,
    smile: -0.9,
    lookX: 1.2,
    nearX: 52,
    nearY: -138,
    nearTurn: -8,
    farX: -54,
    farY: -136,
    farTurn: 10,
  },
  near: 'open',
  far: 'open',
};
const ASLEEP: Stance = {
  pose: { ...REST, turn: 0.3, eyes: 0.05, smile: 0.9, nearX: 60, nearY: 60, farX: -60, farY: 60 },
};

export function Bedroom({ calm }: { calm: boolean }) {
  return (
    <g>
      <rect width="180" height="170" fill={calm ? '#5C74C9' : '#3E4C97'} />
      <g transform="translate(146 42)">
        <rect x="-24" y="-24" width="54" height="50" rx="6" fill={C.white} />
        <rect x="-18" y="-18" width="42" height="38" rx="3" fill={C.night} />
        <circle cx="8" cy="-3" r="8" fill={C.butterPale} />
      </g>
      <Clock x={24} y={30} hour={10} />
      <path d="M-4 170V86a16 16 0 0 1 32 0v84z" fill={C.apricotDeep} />
      {calm ? (
        <>
          <rect x="16" y="98" width="82" height="34" rx="15" fill={C.white} transform="rotate(-6 56 116)" />
          <g transform="translate(142 128) rotate(-74) scale(.54)">
            <Person look={WILSON_LOOK} stance={ASLEEP} />
          </g>
        </>
      ) : (
        <>
          <rect x="22" y="68" width="66" height="74" rx="18" fill={C.white} transform="rotate(-8 56 106)" />
          <g transform="translate(76 142) scale(.55)">
            <Person look={WILSON_LOOK} stance={SUFFERING} />
          </g>
        </>
      )}
      <path d="M14 170v-24c24-20 60-24 96-22 40 2 70 16 70 34v12z" fill={C.butter} />
      <path d="M14 170v-24c24-20 60-24 96-22 14 .7 27 2.9 38 6.2-46-1-92 6-118 39.8z" fill="#FFE695" />
      <path
        d="M44 170c4-16 10-28 20-38M84 170c0-16 4-30 12-42M126 170c-2-14 0-26 6-36"
        fill="none"
        stroke={C.butterDeep}
        strokeWidth="3.5"
      />
      {calm && (
        <g
          fill="none"
          stroke={C.white}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={css.snooze}
        >
          <path d="M70 62h12L70 76h12M88 30h16L88 48h16" />
        </g>
      )}
    </g>
  );
}

export function UtilityRoom({ calm }: { calm: boolean }) {
  return (
    <g>
      <rect width="180" height="170" fill={calm ? '#FFE9B0' : '#FFD876'} />
      <rect y="150" width="180" height="20" fill={C.butterDeep} />
      <path d="M20 26h140" stroke={C.white} strokeWidth="9" strokeLinecap="round" />
      <rect x="34" y="-2" width="22" height="24" rx="4" fill={C.tomato} />
      <rect x="62" y="4" width="18" height="18" rx="4" fill={C.ice} />
      <path d="M120 22c-8-14 2-20 8-22 6 2 16 8 8 22z" fill={C.basil} />
      <g transform="translate(90 160) scale(1.18)">
        <WashingMachine on={!calm} />
        {!calm && <ShakeLines />}
      </g>
      {!calm && (
        <g fill={C.white}>
          <circle cx="34" cy="58" r="7" className={css.float} />
          <circle cx="154" cy="46" r="5" className={css.float} style={{ animationDelay: '-.8s' }} />
        </g>
      )}
    </g>
  );
}
