import { C } from '../palette.ts';
import type { Look } from '../people/Person.tsx';

/** The two neighbors who have the long talk. */

export const WILSON: Look = {
  dir: 1,
  neck: [2, -118],
  face: 'translate(4 -154)',
  skin: '#EBB48C',
  skinLine: '#D2936A',
  arm: { shoulder: [50, -82], sleeve: C.ice, edge: C.iceDeep, cuff: 0.86 },
  torso: (
    <>
      <path d="M-66 60v-122c0-32 24-44 50-48h32c26 4 50 16 50 48V60z" fill={C.ice} />
      <path d="M-40-96V60M-14-104V60M14-104V60M40-96V60" stroke={C.iceDeep} strokeWidth="5" opacity=".5" />
      <path d="M-13-142h26v34c-6 10-20 10-26 0z" fill="#D2936A" />
      <path d="M-15-112L0-94l15-18 9 6-14 24-10-10-10 10-14-24z" fill={C.white} />
    </>
  ),
  head: (
    <>
      <circle cx="-32" cy="-152" r="9" fill="#D2936A" />
      <path d="M-36-168c0-24 16-38 38-38s36 14 36 38v14c0 24-14 40-36 40s-38-16-38-40z" fill="#EBB48C" />
    </>
  ),
  hair: <path d="M-40-158c-10-40 10-62 40-58 16-8 42 0 40 26-14-6-26-6-40-2-16 2-26 10-28 32z" fill="#A6632F" />,
  overEyes: (
    <g fill="none" stroke={C.ink} strokeWidth="3.5">
      <circle cx="-1" cy="0" r="10.5" />
      <circle cx="22" cy="0" r="10.5" />
      <path d="M-12-1l-20-4" />
    </g>
  ),
};

export const SIMGE: Look = {
  dir: -1,
  neck: [0, -118],
  face: 'translate(-4 -154) scale(-1 1)',
  skin: '#E2A67A',
  skinLine: '#C98A62',
  arm: { shoulder: [48, -82], sleeve: C.tomato, edge: C.tomatoDeep, cuff: 0.86 },
  behind: <path d="M-44-176c-10 30-10 66 0 86h84c12-20 12-56 2-86z" fill="#2A1A2E" />,
  torso: (
    <>
      <path d="M-62 60v-120c0-32 24-44 48-48h32c24 4 46 16 46 48V60z" fill={C.tomato} />
      <path d="M-14-142h28v36c-6 10-22 10-28 0z" fill="#C98A62" />
      <path d="M-22-110c12 16 34 16 46 0" stroke={C.tomatoDeep} strokeWidth="9" strokeLinecap="round" fill="none" />
    </>
  ),
  head: <path d="M-36-168c0-24 14-38 36-38s38 14 38 38v14c0 24-16 40-38 40s-36-16-36-40z" fill="#E2A67A" />,
  dangling: { at: [38, -146], drawing: <circle cy="8" r="6" fill={C.butter} /> },
  hair: (
    <>
      <path
        d="M-44-150c-10-46 16-70 46-68 34-2 52 30 42 70l-8 14c-2-22-6-36-12-46-16 10-42 12-58 4-4 8-6 16-10 26z"
        fill="#33203A"
      />
      <path d="M-22-204c10-6 24-8 36-4" stroke="#6A4C74" strokeWidth="5" strokeLinecap="round" fill="none" />
    </>
  ),
};
