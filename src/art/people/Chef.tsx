import { C } from '../palette.ts';
import { Person, type Look } from './Person.tsx';
import { CHEF, type ChefStance } from './poses.ts';
import type { Life } from './usePuppet.ts';

const CHEF_LOOK: Look = {
  dir: 1,
  neck: [0, -104],
  face: 'translate(-9 -132)',
  skin: C.chefSkin,
  skinLine: C.chefSkinDeep,
  arm: { shoulder: [54, -72], sleeve: C.white, edge: C.steel, cuff: 0.86 },
  torso: (
    <>
      <path d="M-70 400v-456c0-30 24-42 52-46h36c28 4 52 16 52 46V400z" fill={C.white} />
      <path d="M-10-98c10 12 10 24 10 104V400" stroke={C.steel} strokeWidth="4" fill="none" />
      <g fill={C.ink}>
        <circle cx="-16" cy="-56" r="4" />
        <circle cx="-16" cy="-34" r="4" />
        <circle cx="-16" cy="-12" r="4" />
        <circle cx="16" cy="-12" r="4" />
        <circle cx="16" cy="-56" r="4" />
        <circle cx="16" cy="-34" r="4" />
      </g>
      <path d="M-14-128h28v34c-6 10-22 10-28 0z" fill={C.chefSkinDeep} />
      <path d="M-30-98c18 12 42 12 60 0l4 14c-20 14-48 14-68 0z" fill={C.butter} />
      <path d="M-6-82l14 0 8 22-14-8-14 8z" fill={C.butterDeep} />
    </>
  ),
  head: (
    <>
      <circle cx="-34" cy="-134" r="9" fill={C.chefSkinDeep} />
      <circle cx="35" cy="-134" r="9" fill={C.chefSkinDeep} />
      <path d="M-37-150c0-20 16-30 38-30s37 10 37 30v14c0 24-15 38-37 38s-38-14-38-38z" fill={C.chefSkin} />
    </>
  ),
  hair: (
    <>
      <path d="M-42-160c-22-4-26-36-2-40 4-24 38-28 46-14 10-14 44-8 44 16 22 6 18 34-4 38l-2 14h-80z" fill={C.white} />
      <path d="M-40-160h80v14h-80z" fill={C.steel} />
      <path d="M-16-164l-4-24M18-164l4-24" stroke={C.steel} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
};

/** On the card for "chef", and behind the pass on the last slide. */
export const Chef = ({ stance, ...rest }: Life & { stance: ChefStance }) => (
  <Person look={CHEF_LOOK} stance={CHEF[stance]} {...rest} />
);
