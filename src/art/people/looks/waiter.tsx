import { C } from '../../palette.ts';
import type { Look } from '../Person.tsx';

const skin = '#C77F55';
const light = '#E8A374';
const shade = '#A35F3D';
const line = '#8A4A30';
const hair = '#33202E';
const hairLight = '#6B4659';
const shadow = '#CBDCE8';

const EAR = (
  <>
    <path d="M-31-6C-41-14-50-6-48 5-46.5 16-39 22-32 18z" fill={skin} />
    <path d="M-42 0C-37.5-2-35.5 4-38.5 10" fill="none" stroke={line} strokeWidth="2.4" strokeLinecap="round" />
  </>
);

/** Shapes of the front view, next to the ones of the side they grow out of. */
const SHAPES = {
  vest: [
    'M-46-2V-62C-46-78-42-90-34-99L-17-104 2-50 21-104 36-99C44-90 48-78 48-62V-2z',
    'M-47-2V-62C-47-78-43-90-35-99L-19-104 0-50 19-104 35-99C43-90 47-78 47-62V-2z',
  ],
  skull: [
    'M-40-14C-42-44-20-58 4-58 28-58 41-44 41-20 41-13 39-9 40-3 43 6 43 17 39 28 34 44 22 55 9 55-12 55-31 45-36 22-39 10-40-2-40-14z',
    'M-40-14C-42-44-22-58 0-58 22-58 42-44 40-14 40-10 40-7 40-3 40 6 39 14 36 22 31 45 14 55 0 55-14 55-31 45-36 22-39 10-40-2-40-14z',
  ],
  quiff: [
    'M-41-28C-47-56-27-77 1-75 11-86 43-84 51-63 55-52 50-42 41-37 43-46 37-52 27-51 7-51-8-47-20-35-25-30-28-25-30-18L-37-15C-39-19-40-23-41-28z',
    'M-41-28C-46-58-28-80 0-80 28-80 46-58 41-28 40-23 39-19 37-15 33-28 30-40 20-45 8-51-8-51-20-45-30-40-32-28-34-15L-37-15C-39-19-40-23-41-28z',
  ],
  strands: [
    'M-27-56C-13-69 9-72 27-67M-17-47C0-60 22-63 41-58',
    'M-26-59C-13-71 13-71 26-59M-24-50C-10-60 10-60 24-50',
  ],
  burn: [
    'M-41-4C-47-26-44-46-31-57L-14-50C-27-42-32-30-32-15L-34-4C-36 0-39 1-41-4z',
    'M-41-4C-44-20-44-34-38-46L-30-42C-34-34-35-24-36-15L-36-4C-37 0-40 0-41-4z',
  ],
  otherBurn: [
    'M38-20C38-24 38-28 38-32L38-32C38-30 38-26 38-24L38-20C38-20 38-20 38-20z',
    'M41-4C44-20 44-34 38-46L30-42C34-34 35-24 36-15L36-4C37 0 40 0 41-4z',
  ],
} as const;

/** Tall and upright, with a wave in his hair and a mustache he is proud of. */
export const WAITER_LOOK: Look = {
  eyes: [4, -178],
  neck: [0, -124],
  skin,
  skinShade: shade,
  skinLine: line,
  blush: '#E0563F',
  iris: '#7A4A2A',
  brows: hair,
  browWeight: 6.4,
  arm: { shoulder: [48, -80], sleeve: C.white, shade: shadow, line: '#B9CCDA', trim: '#E3EDF4', cuff: 0.56, width: 36 },
  torso: (
    <>
      <path d="M-14-136h28v36c-7 10-21 10-28 0z" fill={skin} />
      <path d="M-14-136h28v14c-8 9-20 9-28-2z" fill={shade} />
      <path
        d="M-49 4C-55-18-61-42-62-66-62-88-44-99-20-103L20-103C44-99 62-88 62-66 61-42 56-18 51 4z"
        fill={C.white}
      />
      <path data-part="shirtShade" d="M-49 4C-55-18-61-42-62-66-62-74-59-81-55-86-48-60-47-24-46 4z" fill={shadow} />
      <path data-part="vest" d={SHAPES.vest[0]} fill={C.ink} />
      <path data-part="vestLight" d="M36-99C44-90 48-78 48-62V-2h-6V-62C42-78 40-90 32-100z" fill={C.inkSoft} />
      <path data-part="lapels" d="M-17-104L2-50 21-104 14-106 2-72-11-106z" fill={shadow} />
      <path data-part="opening" d="M2-50V-4" stroke="#1B0B22" strokeWidth="2.4" />
      <g data-part="buttons" fill={C.butterDeep}>
        <circle cx="8" cy="-38" r="2.6" />
        <circle cx="8" cy="-20" r="2.6" />
      </g>
      <g data-part="pocket">
        <path d="M-36-46h18" stroke={C.inkSoft} strokeWidth="3.4" strokeLinecap="round" />
        <path d="M-28-48v-12" stroke={C.butter} strokeWidth="4.4" strokeLinecap="round" />
      </g>
      <g data-part="collar">
        <path d="M-17-108L-5-94 2-104-11-114zM21-108L9-94 2-104 15-114z" fill={C.white} />
        <path d="M-17-108L-5-94M21-108L9-94" stroke="#B9CCDA" strokeWidth="2" strokeLinecap="round" />
        <path d="M2-97C-6-106-16-108-19-104-21-100-21-92-18-89-14-86-6-90 2-97z" fill={C.tomato} />
        <path d="M2-97C10-106 20-108 23-104 25-100 25-92 22-89 18-86 10-90 2-97z" fill={C.tomato} />
        <path
          d="M-3-97L-14-100M-3-95.5L-13-93M7-97L18-100M7-95.5L17-93"
          stroke={C.tomatoDeep}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <rect x="-3" y="-102.5" width="10" height="11" rx="4" fill={C.tomatoDeep} />
      </g>
      <path d="M-50-8H52L50 15H-47z" fill={C.white} />
      <path data-part="apronShade" d="M-50-8H-42L-38 15H-47z" fill={shadow} />
      <path d="M-50-8H52l-.8 7H-49.2z" fill={shadow} />
    </>
  ),
  ear: (
    <>
      {/* The other ear hides behind the head until he looks at us. */}
      <g data-part="otherEar">
        <g transform="translate(-18 0) scale(-1 1)">{EAR}</g>
      </g>
      {EAR}
    </>
  ),
  head: (
    <>
      <path data-part="skull" d={SHAPES.skull[0]} fill={skin} />
      <path
        d="M-40-14C-40-2-39 10-36 22-31 45-12 55 9 55 20 55 29 48 34.5 38 24 47 6 48-8 39-24 29-31 8-31-22c-5 0-9 3-9 8z"
        data-part="headShade"
        fill={shade}
        fillOpacity=".5"
      />
      <path
        data-part="headLight"
        d="M26-52C36-46 41-35 41-20 41-13 39-9 40-3 43 6 43 17 39 28 36.5 36 32 43 26 48 32 39 35.5 28 36 17 36.5 7 33.5 1 34.5-7 36.5-24 34-41 26-52z"
        fill={light}
      />
    </>
  ),
  nose: (
    <>
      <path d="M17 1C20 7 25 11 27 15 28.5 19 25 21.5 20 20.5 16 19 14 9 17 1z" fill={light} opacity=".75" />
      <path
        d="M17.5 3.5C19.5 7 23 10 26.5 13.5 30 17.5 26.5 23 20.5 22.5 16 22 12 21 10.5 17.5"
        fill="none"
        stroke={line}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  hair: (
    <>
      <path data-part="otherBurn" fill={hairLight} />
      <path data-part="burn" d={SHAPES.burn[0]} fill={hairLight} />
      <path data-part="quiff" d={SHAPES.quiff[0]} fill={hair} />
      <path
        data-part="strands"
        d={SHAPES.strands[0]}
        fill="none"
        stroke={hairLight}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
    </>
  ),
  overMouth: (
    <>
      <path
        d="M12 23C6 17-4 18-9 24-12 28-16 28.5-19.5 25.5-18 33.5-8 36 0 33 5 31.2 9 29 12 26.5 15 29 19 31.2 24 33 32 35.5 40 33 41.5 25.5 38 28.5 34.5 27.5 32 24 27 18 18 17 12 23z"
        fill={hair}
      />
      <path
        d="M-5 25C-1 22.5 4 22.5 8 24.5M17 24.5C21 22.5 25 23 28.5 26"
        fill="none"
        stroke={hairLight}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </>
  ),
  front: {
    shapes: SHAPES,
    slides: { collar: -2, lapels: -2, opening: -2, buttons: -8, otherEar: 18 },
    fades: ['headShade', 'headLight', 'shirtShade', 'vestLight', 'pocket', 'apronShade'],
  },
};
