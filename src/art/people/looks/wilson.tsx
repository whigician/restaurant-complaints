import { C } from '../../palette.ts';
import type { Look } from '../Person.tsx';
import { curls } from './curls.ts';

const skin = '#F0B58E';
const light = '#FFD9B9';
const shade = '#D8936C';
const line = '#B9704C';
const hair = '#EFE6DD';
const hairDeep = '#C9B9AB';

/** An egg with glasses. In his pajamas, because it is late, and tired, because it is loud. */
export const WILSON_LOOK: Look = {
  eyes: [4, -160],
  neck: [2, -108],
  skin,
  skinShade: shade,
  skinLine: line,
  blush: '#EE6B55',
  iris: '#4A78A8',
  brows: '#A8917F',
  browWeight: 6.6,
  arm: { shoulder: [46, -74], sleeve: C.ice, shade: C.iceMid, line: '#5FAFD3', trim: C.white, cuff: 0.86, width: 34 },
  torso: (
    <>
      <path d="M-13-128h28v38c-7 9-21 9-28 0z" fill={shade} />
      <path d="M-62 60C-62 20-62-20-61-52-60-76-42-88-18-94L20-94C44-88 60-76 61-52 62-20 62 20 62 60z" fill={C.ice} />
      <path d="M-42-84V60M-22-92V60M22-92V60M42-85V60" stroke={C.iceDeep} strokeWidth="4.6" opacity=".55" />
      <path d="M-62 60C-62 20-62-20-61-52-60-62-57-70-51-76-50-30-52 20-50 60z" fill={C.iceDeep} opacity=".3" />
      <path d="M1-78V60" stroke={C.iceDeep} strokeWidth="2.6" />
      <g fill={C.white}>
        <circle cx="8" cy="-48" r="4" />
        <circle cx="8" cy="-20" r="4" />
      </g>
      <path
        d="M-20-98C-14-88-6-80 1-76L-14-60C-24-68-30-80-30-92zM22-98C16-88 8-80 1-76L16-60C26-68 32-80 32-92z"
        fill={C.white}
      />
      <path d="M-14-60L1-76 16-60" fill="none" stroke={C.iceMid} strokeWidth="2.6" strokeLinejoin="round" />
    </>
  ),
  ear: (
    <>
      <path d="M-30-6C-42-15-52-6-49 7-47 18-39 23-31 18z" fill={skin} />
      <path d="M-43 0C-38-2-36 5-39 12" fill="none" stroke={line} strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  head: (
    <>
      <path
        d={curls(
          [
            [-28, 14],
            [-44, 14],
            [-54, 0],
            [-54, -18],
            [-44, -32],
            [-28, -30],
          ],
          0.6,
        )}
        fill={hairDeep}
      />
      <path
        d="M-37-14C-40-50-20-70 4-70 28-70 41-50 40-22 40-12 38.5-8 39.5-2 43 10 43 22 37 34 30 47 19 54 9 54-12 54-31 44-35 22-38 10-37-2-37-14z"
        fill={skin}
      />
      <path
        d="M-37-14C-37-2-38 10-35 22-31 44-12 54 9 54 18 54 26 49 32.5 41 22 46 5 46-8 38-22 29-28 8-28-20c-5 0-9 2-9 6z"
        fill={shade}
        opacity=".42"
      />
      <path
        d="M25-63C36-55 41-40 40-22 40-12 38.5-8 39.5-2 43 10 43 22 37 34 35 38 32 41.5 29 44.5 34 35 37 25 37 15 37 6 33.5 0 34-8 35-26 34-48 25-63z"
        fill={light}
      />
      <path
        d={curls(
          [
            [-26, 6],
            [-40, 8],
            [-48, -4],
            [-46, -20],
            [-34, -26],
            [-28, -14],
          ],
          0.6,
        )}
        fill={hair}
      />
      <path
        d="M-14-47C-2-52 14-52 26-47M-10-38C0-42 12-42 21-39"
        fill="none"
        stroke={shade}
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity=".6"
      />
    </>
  ),
  nose: (
    <>
      <path d="M15 8C18 4 24 5 28 10 32 15 31 22 25 23.5 19 25 12 23 10.5 18 10 14 12 11 15 8z" fill={light} />
      <path
        d="M10.5 18C12 23 19 25 25 23.5 30 22 31.5 16 29 11.5"
        fill="none"
        stroke={line}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </>
  ),
  overMouth: (
    <path
      d="M-13 14C-9 17-3 17 1 14.5M18 15C22 17 27 16.5 31 13.5"
      fill="none"
      stroke={shade}
      strokeWidth="2.6"
      strokeLinecap="round"
      transform="translate(0 -2)"
    />
  ),
  overEyes: (
    <g fill="none" stroke={C.ink} strokeWidth="3.2">
      <circle cx="-6" cy="1" r="14.5" />
      <circle cx="24" cy="1" r="12.5" />
      <path d="M8.5 0C10-2 11-2 11.5 0M-20.5-1L-38-4" strokeLinecap="round" />
      <path d="M-14-6l5-4M17-5l4.5-4" stroke={C.white} strokeWidth="2.6" strokeLinecap="round" opacity=".85" />
    </g>
  ),
  hair: (
    <path
      d="M2-69C-2-80 6-88 14-84M8-70C10-80 20-84 26-78M-4-68C-12-76-10-86-2-88"
      fill="none"
      stroke={hairDeep}
      strokeWidth="3.4"
      strokeLinecap="round"
    />
  ),
};
