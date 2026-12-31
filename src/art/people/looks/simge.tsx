import { C } from '../../palette.ts';
import type { Look } from '../Person.tsx';

const skin = '#E3A67B';
const light = '#F9CDA6';
const shade = '#C68259';
const line = '#A5653F';
const hair = '#2C1A38';
const hairLight = '#5F4578';

/** Straight lines and a sharp bob, in the hoodie she wears for laundry night. */
export const SIMGE_LOOK: Look = {
  eyes: [2, -161],
  neck: [0, -110],
  skin,
  skinShade: shade,
  skinLine: line,
  blush: '#E8604A',
  iris: '#6B4226',
  brows: hair,
  browWeight: 5.2,
  lips: '#C5443F',
  lashes: true,
  nails: C.butter,
  arm: {
    shoulder: [45, -72],
    sleeve: C.tomato,
    shade: C.tomatoDeep,
    line: '#A92A16',
    trim: C.tomatoDeep,
    cuff: 0.86,
    width: 36,
  },
  behind: <path d="M-46-30C-54-6-54 22-48 46-30 56 22 56 38 44 42 22 42-6 38-30z" fill="#1D1026" />,
  torso: (
    <>
      <path d="M-40-104C-34-120 34-120 42-104 48-92 44-78 32-72L-30-72C-42-78-46-92-40-104z" fill={C.tomatoDeep} />
      <path d="M-13-124h27v34c-7 9-20 9-27 0z" fill={shade} />
      <path
        d="M-64 60C-63 24-62-22-61-52-59-78-40-90-20-95-14-84-6-78 1-77 8-78 16-84 22-95 42-90 60-78 61-52 62-22 63 24 64 60z"
        fill={C.tomato}
      />
      <path d="M-64 60C-63 24-62-22-61-52-60-62-57-70-51-76-49-30-52 20-50 60z" fill={C.tomatoDeep} opacity=".7" />
      <path d="M51-76C57-70 60-62 61-52 62-22 63 24 64 60h-6C58 20 56-40 51-76z" fill={C.coral} />
      <path
        d="M-20-95C-14-84-6-78 1-77 8-78 16-84 22-95"
        fill="none"
        stroke={C.tomatoDeep}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M-8-76C-10-62-8-50-10-40M10-76C12-64 9-56 11-46"
        fill="none"
        stroke={C.white}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path d="M-30-16H32L36 24H-34z" fill={C.tomatoDeep} opacity=".5" />
    </>
  ),
  head: (
    <>
      <path
        d="M-37-12C-39-42-20-55 4-55 28-55 40-41 40-18 40-11 38.5-8 39.5-2 42 8 40 20 34 30 26 44 17 51 9.5 51-8 51-28 40-33 20-36 8-37 0-37-12z"
        fill={skin}
      />
      <path
        d="M-37-12C-37 0-36 8-33 20-28 40-8 51 9.5 51 16 51 24 46 30 37 20 43 5 43-8 35-22 26-28 6-28-20c-5 0-9 3-9 8z"
        fill={shade}
        opacity=".42"
      />
      <path
        d="M26-49C35-43 40-33 40-18 40-11 38.5-8 39.5-2 42 8 40 20 34 30 32 34 30 37 27.5 40 32 32 35 23 35 14 35 5 33 0 34-7 35.5-22 33-38 26-49z"
        fill={light}
      />
    </>
  ),
  dangling: { at: [-36, 17], drawing: <circle cy="6" r="5.5" fill={C.butter} /> },
  nose: (
    <>
      <path d="M17 5C20 9 24 12 25.5 14.5 26 17.5 22 19 18.5 18 16 17 15 11 17 5z" fill={light} opacity=".85" />
      <path
        d="M20 7C24 11 28 15.5 23.5 19 20 20.8 16 19.8 13 17.5"
        fill="none"
        stroke={line}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </>
  ),
  hair: (
    <>
      <path
        d="M-48 38C-56 10-56-22-46-42-34-66-10-74 10-72 34-70 48-54 47-30 47-22 45-16 42-12 34-26 14-32-4-30-16-29-24-26-29-22-30-4-28 20-24 40-32 46-42 46-48 38z"
        fill={hair}
      />
      <path
        d="M-38-38C-28-56-8-64 12-62M-44-16C-46 2-45 18-42 32M4-31C16-31 30-27 40-17"
        fill="none"
        stroke={hairLight}
        strokeWidth="3.8"
        strokeLinecap="round"
      />
    </>
  ),
};
