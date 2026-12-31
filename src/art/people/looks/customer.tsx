import { C } from '../../palette.ts';
import type { Look } from '../Person.tsx';
import { curls } from './curls.ts';
import { RoundEar, RoundHead, SmallNose, type Tones } from './parts.tsx';

const tones: Tones = { skin: '#F6BF9A', light: '#FFDDC2', shade: '#E39A78', line: '#C97858' };
const { skin, shade, line } = tones;
const hair = '#8C2F42';
const hairDeep = '#66202F';
const hairLight = '#BC5563';
const knit = '#3F62D4';
const knitDeep = '#2C48A8';
const knitLight = '#7493F2';

/** All circles: curls tied up in a scarf, a big collar and hoops in her ears. */
export const CUSTOMER_LOOK: Look = {
  eyes: [2, -166],
  neck: [0, -114],
  skin,
  skinShade: shade,
  skinLine: line,
  blush: '#F0664F',
  iris: '#2F7D6B',
  brows: '#7A2637',
  browWeight: 4.8,
  lips: '#D94B4B',
  lashes: true,
  nails: C.tomato,
  arm: { shoulder: [45, -70], sleeve: knit, shade: knitDeep, line: '#30509F', trim: knitDeep, cuff: 0.86, width: 36 },
  behind: (
    <>
      <path
        d={curls([
          [-46, 18],
          [-52, -2],
          [-46, -22],
          [-20, -34],
          [10, -20],
          [8, 20],
          [0, 42],
          [-16, 56],
          [-36, 46],
        ])}
        fill={hairDeep}
      />
    </>
  ),
  torso: (
    <>
      <path d="M-13-124h26v36c-7 9-19 9-26 0z" fill={shade} />
      <path d="M-66 60C-64 32-62-24-62-54-60-80-40-93-16-98L16-98C40-93 59-80 61-54 61-24 63 32 65 60z" fill={knit} />
      <path d="M-68 60C-65 32-62-24-61-54-60-64-56-72-50-78-46-40-50 20-52 60z" fill={knitDeep} opacity=".7" />
      <path d="M50-78C56-72 59-64 60-54 61-24 64 32 67 60h-6C59 20 56-40 50-78z" fill={knitLight} />
      <g fill="none" stroke={knitDeep} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" opacity=".55">
        <path d="M-34-52l6 6 6-6M-14-52l6 6 6-6M6-52l6 6 6-6M26-52l6 6 6-6" />
        <path d="M-24-34l6 6 6-6M-4-34l6 6 6-6M16-34l6 6 6-6" />
        <path d="M-34-16l6 6 6-6M-14-16l6 6 6-6M6-16l6 6 6-6M26-16l6 6 6-6" />
      </g>
      <path
        d="M-27-96C-29-108-25-116-19-117 -8-112 10-112 21-117 27-116 30-108 28-96 26-84 12-78 0-78-13-78-25-84-27-96z"
        fill={knit}
      />
      <path d="M-27-96C-29-108-25-116-19-117-16-104-14-92-15-81-22-84-26-89-27-96z" fill={knitDeep} opacity=".7" />
      <path
        d="M-14-111C-13-100-12-91-11-81M-3-110V-79M8-110C8-100 8-90 7-79M18-113C19-102 18-92 16-83"
        fill="none"
        stroke={knitDeep}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </>
  ),
  ear: <RoundEar {...tones} />,
  head: <RoundHead {...tones} />,
  dangling: {
    at: [-37, 17],
    drawing: <circle cy="10.5" r="9" fill="none" stroke={C.butterDeep} strokeWidth="3.6" />,
  },
  nose: <SmallNose {...tones} />,
  overMouth: (
    <g fill={line} opacity=".55">
      <circle cx="-13" cy="14" r="1.5" />
      <circle cx="-8" cy="18" r="1.5" />
      <circle cx="-16" cy="20" r="1.5" />
      <circle cx="30" cy="13" r="1.4" />
      <circle cx="34" cy="17" r="1.4" />
    </g>
  ),
  hair: (
    <>
      <path
        d={curls([
          [-30, -52],
          [-44, -66],
          [-44, -88],
          [-28, -106],
          [-4, -112],
          [20, -106],
          [34, -90],
          [36, -70],
          [24, -52],
        ])}
        fill={hairDeep}
      />
      <path
        d={curls([
          [-24, -50],
          [-34, -68],
          [-30, -88],
          [-12, -100],
          [12, -100],
          [28, -86],
          [30, -68],
          [18, -50],
        ])}
        fill={hair}
      />
      <path
        d="M-20-84C-22-94-8-98-6-88-5-82-12-80-13-85M6-92C16-98 26-88 18-80 13-76 7-81 11-85M-2-68C-12-74-18-62-10-58M14-62C22-68 26-58 20-54"
        fill="none"
        stroke={hairLight}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d={curls(
          [
            [-43, -4],
            [-46, -22],
            [-38, -40],
            [-16, -52],
            [14, -52],
            [36, -42],
            [44, -28],
            [40, -18],
            [28, -26],
            [14, -34],
            [-2, -34],
            [-16, -28],
            [-27, -16],
            [-33, 0],
          ],
          0.6,
        )}
        fill={hair}
      />
      <path d="M46-41C26-60-22-62-46-31L-40-17C-20-43 22-46 45-26z" fill={C.butter} />
      <path d="M46-41C26-60-22-62-46-31L-44.5-27C-22-55 24-54 46-36z" fill="#FFE695" />
      <g fill={C.tomato}>
        <circle cx="-31" cy="-34" r="2.6" />
        <circle cx="-15" cy="-45" r="2.6" />
        <circle cx="3" cy="-49" r="2.6" />
        <circle cx="21" cy="-46" r="2.6" />
      </g>
      <path d="M38-41C36-57 45-67 56-66 55-55 49-45 38-41z" fill={C.butter} />
      <path d="M39-38C52-45 63-40 66-30 56-27 45-30 39-38z" fill={C.butterDeep} />
      <circle cx="38" cy="-39" r="6" fill={C.butterDeep} />
    </>
  ),
};
