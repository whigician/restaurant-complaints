import { C } from '../../palette.ts';
import type { Look } from '../Person.tsx';
import { curls } from './curls.ts';

const skin = '#97593A';
const light = '#BE7D54';
const shade = '#734229';
const beard = '#2A1620';
const beardLight = '#5A3946';
const shadow = '#CBDCE8';

/** A barrel with a beard, under the tallest hat in the house. */
export const CHEF_LOOK: Look = {
  eyes: [2, -170],
  neck: [0, -118],
  skin,
  skinShade: shade,
  skinLine: '#5A301D',
  blush: '#D9543C',
  iris: '#5A3420',
  brows: beard,
  browWeight: 7.4,
  lips: '#B9604F',
  arm: { shoulder: [60, -74], sleeve: C.white, shade: shadow, line: '#B9CCDA', trim: '#E3EDF4', cuff: 0.86, width: 42 },
  torso: (
    <>
      <path d="M-18-126h38v34c-8 10-30 10-38 0z" fill={shade} />
      <path
        d="M-92 80C-94 20-84-30-76-62-70-86-48-96-22-100L24-100C50-96 72-86 78-62 86-30 96 20 94 80z"
        fill={C.white}
      />
      <path d="M-92 80C-94 20-84-30-76-62-74-70-70-77-64-82-62-40-72 20-68 80z" fill={shadow} />
      <path d="M2-84C20-60 24-20 22 80" fill="none" stroke="#B9CCDA" strokeWidth="3" />
      <g fill={C.ink}>
        <circle cx="-16" cy="-52" r="4.4" />
        <circle cx="-18" cy="-28" r="4.4" />
        <circle cx="-19" cy="-4" r="4.4" />
        <circle cx="38" cy="-50" r="4.4" />
        <circle cx="42" cy="-26" r="4.4" />
        <circle cx="43" cy="-2" r="4.4" />
      </g>
      <path d="M-34-100C-16-86 20-86 38-100 44-94 44-84 38-78 18-66-14-66-34-78-40-84-40-94-34-100z" fill={C.butter} />
      <path d="M-34-78C-14-66 18-66 38-78 40-80 41-82 42-84 22-74-16-74-38-84-37-82-36-80-34-78z" fill={C.butterDeep} />
      <path d="M8-72C20-66 26-54 24-42 12-46 4-58 8-72zM4-72C-8-68-14-58-13-48-2-52 4-60 4-72z" fill={C.butter} />
      <circle cx="6" cy="-74" r="6.5" fill={C.butterDeep} />
    </>
  ),
  ear: (
    <>
      <path d="M-35-4C-45-12-54-4-52 7-50.5 17-43 22-36 18z" fill={skin} />
      <path d="M-46 1C-42-1-40 5-42.5 11" fill="none" stroke={shade} strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),
  head: (
    <>
      <path
        d="M-44-12C-46-42-24-54 4-54 30-54 45-40 45-16 45-9 43-6 44 0 48 12 47 24 42 36 36 52 22 60 8 60-16 60-34 50-40 26-43 12-44 0-44-12z"
        fill={skin}
      />
      <path
        d="M-44-12C-44 0-43 12-40 26-38 30-36 34-33 38-34 16-34-6-32-24-39-24-44-18-44-12z"
        fill={shade}
        opacity=".55"
      />
      <path
        d="M30-47C40-41 45-31 45-16 45-9 43-6 44 0 46 6 47 12 46.5 18 43 14 40 10 39.5 4 38.5-2 40-8 39.5-18 39-30 36-40 30-47z"
        fill={light}
      />
    </>
  ),
  beard: (
    <>
      <path
        d="M-44-2C-45 14-43 29-37 43-29 61-13 69 9 69 28 69 40 59 45 43 48 33 48 21 46.5 9 44 16 40 20 34 21 27 21.5 20 20 12 22.5 2 20-7 22-15 20.5-27 18-34 11-36-1z"
        fill={beard}
      />
      <path
        d="M-34 30C-29 42-20 52-8 57M-24 30C-20 39-14 45-6 49M38 34C35 42 30 50 23 55"
        fill="none"
        stroke={beardLight}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  ),
  nose: (
    <>
      <path d="M13 7C15 3 21 2 26 6 33 10 34 18 29 21 23 24 14 23.5 10.5 19 9 15 11 10 13 7z" fill={light} />
      <path
        d="M10.5 18C14 23.5 23 24 29 21 32 19 33 15.5 31 12"
        fill="none"
        stroke="#5A301D"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </>
  ),
  hair: (
    <>
      <path
        d={curls(
          [
            [-42, -60],
            [-60, -74],
            [-62, -96],
            [-44, -114],
            [-18, -124],
            [12, -124],
            [36, -114],
            [50, -95],
            [48, -74],
            [36, -60],
          ],
          0.58,
        )}
        fill={C.white}
      />
      <path d="M-42-60A14 14 0 0 1-60-74 13 13 0 0 1-62-96 15 15 0 0 1-50-111C-50-96-46-78-36-60z" fill={shadow} />
      <path
        d="M-22-68C-27-82-27-94-22-106M4-70C2-84 2-96 4-110M27-68C30-80 32-90 31-101"
        fill="none"
        stroke="#B9CCDA"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path d="M-43-32C-20-47 24-49 46-34L43-63C20-74-18-73-42-61z" fill={C.white} />
      <path d="M-43-32C-37-36-31-39.5-25-41.5L-27-67.5C-33-66-38-63.5-42-61z" fill={shadow} />
    </>
  ),
};
