import { C } from '../../palette.ts';
import type { Look } from '../Person.tsx';
import { curls } from './curls.ts';
import { Neck, RoundEar, RoundHead, SmallNose, Top, type Tones } from './parts.tsx';

const his: Tones = { skin: '#A9683F', light: '#D08E5E', shade: '#80492B', line: '#66371F' };
const hers: Tones = { skin: '#F8C6A2', light: '#FFE2C9', shade: '#E7A17E', line: '#CC7E5C' };

/** The two people upstairs. They like music, and each other. */
export const HIS_LOOK: Look = {
  eyes: [2, -164],
  neck: [0, -112],
  skin: his.skin,
  skinShade: his.shade,
  skinLine: his.line,
  blush: '#DB573D',
  iris: '#5A3420',
  brows: '#2A1620',
  browWeight: 6,
  arm: {
    shoulder: [46, -70],
    sleeve: C.butter,
    shade: C.butterDeep,
    line: '#DE9C1C',
    trim: C.butterDeep,
    cuff: 0.4,
    width: 36,
  },
  behind: (
    <path
      d={curls([
        [-34, 22],
        [-56, 6],
        [-64, -22],
        [-56, -52],
        [-34, -76],
        [0, -86],
        [34, -78],
        [54, -56],
        [58, -28],
        [40, -10],
      ])}
      fill="#2A1620"
    />
  ),
  torso: (
    <>
      <Neck {...his} />
      <Top color={C.butter} shade={C.butterDeep} light="#FFE695">
        <path d="M-22-95C-12-80 14-80 24-95" fill="none" stroke={C.butterDeep} strokeWidth="7" strokeLinecap="round" />
        <path d="M-60-34H60M-61-16H61" stroke={C.tomato} strokeWidth="8" opacity=".85" />
      </Top>
    </>
  ),
  ear: <RoundEar {...his} />,
  head: <RoundHead {...his} />,
  nose: <SmallNose {...his} />,
  hair: (
    <>
      <path
        d={curls(
          [
            [-42, -2],
            [-44, -24],
            [-34, -44],
            [-10, -54],
            [16, -54],
            [38, -42],
            [44, -26],
            [32, -30],
            [14, -38],
            [-4, -38],
            [-20, -30],
            [-30, -16],
          ],
          0.6,
        )}
        fill="#2A1620"
      />
      <path
        d="M-44-54C-34-68-18-76-2-77M-22-60C-12-66 0-68 10-67"
        fill="none"
        stroke="#5A3946"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </>
  ),
};

export const HER_LOOK: Look = {
  eyes: [2, -161],
  neck: [0, -110],
  skin: hers.skin,
  skinShade: hers.shade,
  skinLine: hers.line,
  blush: '#F0664F',
  iris: '#4B8A4F',
  brows: '#A8431C',
  browWeight: 4.6,
  lips: '#D9544B',
  lashes: true,
  arm: { shoulder: [45, -70], sleeve: C.ice, shade: C.iceMid, line: '#6DB6D6', trim: C.white, cuff: 0.4, width: 34 },
  behind: <path d="M-34-34C-62-44-80-22-74 4-70 22-78 34-88 40-70 48-50 40-46 20-42 2-36-8-28-14z" fill="#C24E20" />,
  torso: (
    <>
      <Neck {...hers} />
      <Top color={C.ice} shade={C.iceMid} light={C.icePale}>
        <path d="M-22-95C-12-78 14-78 24-95" fill="none" stroke={C.white} strokeWidth="7" strokeLinecap="round" />
        <circle cx="2" cy="-40" r="15" fill={C.white} />
        <path d="M2-49l2.8 6 6.4.6-4.8 4.2 1.4 6.4L2-35l-5.8 3.2 1.4-6.4-4.8-4.2 6.4-.6z" fill={C.butterDeep} />
      </Top>
    </>
  ),
  ear: <RoundEar {...hers} />,
  head: <RoundHead {...hers} />,
  nose: <SmallNose {...hers} />,
  hair: (
    <>
      <path
        d="M-41 2C-50-22-46-50-28-62-10-76 24-74 38-56 47-44 46-30 41-18 34-30 22-38 6-42-6-32-20-26-30-20-34-12-36-4-36 4z"
        fill="#E8693A"
      />
      <path
        d="M-32-44C-20-58-2-62 14-59M-34-24C-26-34-14-40-4-43"
        fill="none"
        stroke="#FB9C6B"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <circle cx="-38" cy="-32" r="7" fill={C.butter} />
    </>
  ),
};
