import { C } from '../../palette.ts';
import type { Look } from '../Person.tsx';
import { Neck, RoundEar, RoundHead, SmallNose, Top, type Tones } from './parts.tsx';

const tones: Tones = { skin: '#EDB087', light: '#FFD5B3', shade: '#D18E66', line: '#B06E48' };
const { skin, shade, line } = tones;
const hair = '#F7C64A';
const hairDeep = '#DD9F2A';
const hairLight = '#FFE595';

/** A long braid that must have taken hours. She did not mind. */
export const PATIENCE_LOOK: Look = {
  eyes: [2, -161],
  neck: [0, -110],
  skin,
  skinShade: shade,
  skinLine: line,
  blush: '#F06A50',
  iris: '#4B7DB5',
  brows: '#B67B1E',
  browWeight: 4.6,
  lips: '#D2574E',
  lashes: true,
  arm: {
    shoulder: [46, -70],
    sleeve: C.teal,
    shade: C.tealDeep,
    line: '#0A3F46',
    trim: C.tealDeep,
    cuff: 0.86,
    width: 36,
  },
  behind: <path d="M-46-30C-54-8-52 16-44 34-34 44-14 44-6 34L10-40z" fill={hairDeep} />,
  torso: (
    <>
      <Neck {...tones} />
      <Top color={C.teal} shade={C.tealDeep} />
      <path d="M-24-97C-14-80 16-80 26-97L32-90C22-68-20-68-30-90z" fill="#1D7E87" />
    </>
  ),
  ear: <RoundEar {...tones} />,
  head: <RoundHead {...tones} />,
  nose: <SmallNose {...tones} />,
  hair: (
    <>
      <path
        d="M-42 6C-52-18-48-48-30-62-12-76 22-76 38-58 48-46 47-30 41-18 38-32 28-42 14-46-2-36-22-28-31-18-34-10-36-2-36 6z"
        fill={hair}
      />
      <path
        d="M-34-40C-22-56-4-62 12-60M-38-20C-28-34-10-42 6-47M22-58C32-52 38-44 40-34"
        fill="none"
        stroke={hairLight}
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <g fill={hair}>
        <ellipse cx="-42" cy="34" rx="11" ry="10" transform="rotate(20 -42 34)" />
        <ellipse cx="-40" cy="50" rx="12" ry="10" transform="rotate(-20 -40 50)" fill={hairDeep} />
        <ellipse cx="-36" cy="66" rx="12" ry="10.5" transform="rotate(20 -36 66)" />
        <ellipse cx="-33" cy="83" rx="11" ry="10" transform="rotate(-20 -33 83)" fill={hairDeep} />
        <ellipse cx="-29" cy="98" rx="10" ry="9.5" transform="rotate(20 -29 98)" />
        <path d="M-34 106c-6 8-6 16-2 24 4-2 6-6 8-6 2 2 6 4 10 2 0-8-4-16-8-20z" />
      </g>
      <path d="M-35 106h15" stroke={C.tomato} strokeWidth="6" strokeLinecap="round" />
    </>
  ),
};
