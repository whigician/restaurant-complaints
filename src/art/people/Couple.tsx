import type { ReactNode } from 'react';
import { C } from '../palette.ts';
import { Person, type Look } from './Person.tsx';
import { CUSTOMER, WAITER, type CustomerStance, type WaiterStance } from './poses.ts';
import type { Life } from './usePuppet.ts';

const WAITER_LOOK: Look = {
  dir: 1,
  neck: [2, -128],
  face: 'translate(4 -166)',
  skin: C.waiterSkin,
  skinLine: C.waiterSkinDeep,
  arm: { shoulder: [50, -90], sleeve: C.white, edge: C.steel, cuff: 0.54 },
  torso: (
    <>
      <path d="M-64 60v-130c0-30 22-44 48-48h32c26 4 48 18 48 48V60z" fill={C.white} />
      <path d="M-14-122L0-98l14-24 8 5-9 22H-13l-9-22z" fill={C.steel} />
      <path d="M-36 60v-128h72V60z" fill={C.ink} />
      <path d="M-33-66l10-50M33-66l-10-50" stroke={C.ink} strokeWidth="9" strokeLinecap="round" />
      <path d="M-13-150h26v32c-6 10-20 10-26 0z" fill={C.waiterSkinDeep} />
      <path d="M0-110l-17-10v20zM0-110l17-10v20z" fill={C.tomato} />
      <circle cy="-110" r="5" fill={C.tomatoDeep} />
    </>
  ),
  head: (
    <>
      <circle cx="-33" cy="-164" r="10" fill={C.waiterSkinDeep} />
      <path d="M-36-178c0-24 16-38 38-38 24 0 38 14 38 38v16c0 24-16 40-38 40s-38-16-38-40z" fill={C.waiterSkin} />
    </>
  ),
  hair: (
    <>
      <path
        d="M-40-162c-8-40 8-68 44-66 12-8 40-2 40 24 0 8-2 14-5 18-6-10-18-12-32-10-14 1-24-2-30 6-6 7-6 16-9 28z"
        fill={C.waiterHair}
      />
      <path d="M-10-216c8-6 20-7 30-4" stroke="#5A3E50" strokeWidth="5" strokeLinecap="round" fill="none" />
    </>
  ),
  overMouth: <path d="M11 13c-4-4-11-3-16 3 4 4 12 5 16 1 4 4 12 3 16-1-5-6-12-7-16-3z" fill={C.waiterHair} />,
};

const CUSTOMER_LOOK: Look = {
  dir: -1,
  neck: [0, -118],
  face: 'translate(-6 -156) scale(-1 1)',
  skin: C.customerSkin,
  skinLine: C.customerSkinDeep,
  arm: { shoulder: [50, -82], sleeve: C.knit, edge: C.knitDeep, cuff: 0.9 },
  behind: (
    <g fill={C.customerHairDeep}>
      <circle cx="30" cy="-118" r="30" />
      <circle cx="46" cy="-146" r="28" />
    </g>
  ),
  torso: (
    <>
      <path d="M-70 60c3-20 6-98 8-122 0-30 22-42 46-46h32c24 4 46 16 46 46V60z" fill={C.knit} />
      <path d="M-24-104c10 14 38 14 48 0l8 4c-10 24-54 24-64 0z" fill={C.knitDeep} />
      <path d="M-12-138h26v34c-6 10-20 10-26 0z" fill={C.customerSkinDeep} />
    </>
  ),
  head: (
    <>
      <path d="M-38-168c0-24 14-38 38-38s36 14 36 38v14c0 24-14 40-36 40s-38-16-38-40z" fill={C.customerSkin} />
      <circle cx="33" cy="-152" r="9" fill={C.customerSkinDeep} />
    </>
  ),
  dangling: { at: [35, -145], drawing: <circle cy="9" r="6" fill={C.butterDeep} /> },
  hair: (
    <>
      <g fill={C.customerHair}>
        <circle cx="-22" cy="-200" r="20" />
        <circle cx="2" cy="-212" r="24" />
        <circle cx="28" cy="-200" r="23" />
        <circle cx="42" cy="-176" r="20" />
        <circle cx="18" cy="-236" r="22" />
        <circle cx="-34" cy="-184" r="12" />
      </g>
      <path
        d="M6-248c8-5 18-5 25 0M-28-208c6-6 14-8 22-7"
        stroke="#A9495C"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  overMouth: <circle cx="-7" cy="13" r="6" fill={C.coral} opacity=".55" />,
};

export const Waiter = ({ stance, ...rest }: Life & { stance: WaiterStance; holding?: ReactNode }) => (
  <Person look={WAITER_LOOK} stance={WAITER[stance]} {...rest} />
);

export const Customer = ({ stance, ...rest }: Life & { stance: CustomerStance }) => (
  <Person look={CUSTOMER_LOOK} stance={CUSTOMER[stance]} {...rest} />
);
