import { C } from '../palette.ts';
import css from './Neighbors.module.css';

/** What is behind each window, before and after the reply that solves it. */

export function MusicRoom({ calm }: { calm: boolean }) {
  if (calm) {
    return (
      <g>
        <rect width="150" height="118" fill="#46589E" />
        <path d="M112 118V52" stroke={C.ink} strokeWidth="4" />
        <path d="M96 54l8-24h18l8 24z" fill={C.butter} />
        <path d="M84 118l14-62h30l16 62z" fill={C.butter} opacity=".22" />
        <circle cx="34" cy="62" r="12" fill="#C98659" />
        <path d="M22 60c0-16 24-16 24 0-6-5-18-5-24 0z" fill={C.ink} />
        <circle cx="66" cy="64" r="12" fill={C.customerSkin} />
        <path d="M54 66c-3-20 26-20 24 2-2-8-18-10-24-2z" fill={C.tomatoDeep} />
        <path d="M18 100c0-34 32-34 32 0zM50 100c0-32 32-32 32 0z" fill={C.butterDeep} />
        <path d="M8 118V90a8 8 0 0 1 16 0v4h52v-4a8 8 0 0 1 16 0v28z" fill={C.tomato} />
      </g>
    );
  }
  return (
    <g>
      <rect width="150" height="118" fill="#5B2E91" />
      <g className={css.lights}>
        <path d="M75 0L10 118h44z" fill={C.butter} opacity=".5" />
        <path d="M75 0l-8 118h42z" fill={C.coral} opacity=".5" />
        <path d="M75 0l54 118h40z" fill={C.ice} opacity=".45" />
      </g>
      <path d="M75 0v10" stroke={C.white} strokeWidth="3" />
      <circle cx="75" cy="22" r="13" fill={C.white} />
      <path
        d="M62 22h26M75 9v26M65 14c6 5 14 5 20 0M65 30c6-5 14-5 20 0"
        stroke={C.steelDeep}
        strokeWidth="2"
        fill="none"
      />
      <g className={css.dance}>
        <circle cx="68" cy="62" r="12" fill="#C98659" />
        <path d="M56 60c0-17 24-17 24 0-6-5-18-5-24 0z" fill={C.ink} />
        <path d="M52 118V92c0-20 32-20 32 0v26z" fill={C.butter} />
        <path d="M55 88L42 66M81 88l12-24" stroke={C.butter} strokeWidth="9" strokeLinecap="round" />
      </g>
      <g className={css.dance} style={{ animationDelay: '-.25s' }}>
        <circle cx="114" cy="68" r="12" fill={C.customerSkin} />
        <path d="M101 72c-4-22 28-22 26 2-2-9-19-11-26-2z" fill={C.tomatoDeep} />
        <path d="M98 118V98c0-20 32-20 32 0v20z" fill={C.ice} />
        <path d="M101 94L92 74M127 94l12-18" stroke={C.ice} strokeWidth="9" strokeLinecap="round" />
      </g>
      <g className={css.thump}>
        <rect x="6" y="46" width="36" height="72" rx="6" fill={C.ink} />
        <circle cx="24" cy="66" r="9" fill={C.coral} />
        <circle cx="24" cy="94" r="14" fill={C.coral} />
        <circle cx="24" cy="94" r="6" fill={C.ink} />
      </g>
    </g>
  );
}

const fur = '#B8693D';
const furDeep = '#8A4727';

export function DogRoom({ calm }: { calm: boolean }) {
  if (calm) {
    return (
      <g>
        <rect width="150" height="118" fill="#46589E" />
        <circle cx="122" cy="26" r="12" fill={C.butterPale} />
        <circle cx="127" cy="22" r="11" fill="#46589E" />
        <ellipse cx="72" cy="104" rx="60" ry="13" fill={C.tomato} />
        <ellipse cx="72" cy="99" rx="50" ry="8" fill={C.coral} />
        <path d="M34 98c0-32 74-36 78 0z" fill={fur} />
        <path d="M110 96c10-2 12-12 4-16" stroke={fur} strokeWidth="8" strokeLinecap="round" fill="none" />
        <path d="M22 94c-2-22 42-26 44-4 0 8-6 10-16 10H34c-8 0-12-2-12-6z" fill={fur} />
        <path d="M52 76c14-2 18 16 8 22-8-2-12-12-8-22z" fill={furDeep} />
        <ellipse cx="23" cy="92" rx="5" ry="4" fill={C.ink} />
        <path d="M33 86c3 3 7 3 9 0" stroke={C.ink} strokeWidth="3" strokeLinecap="round" fill="none" />
        <g
          fill="none"
          stroke={C.white}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={css.snooze}
        >
          <path d="M56 52h12L56 66h12M76 28h16L76 46h16" />
        </g>
      </g>
    );
  }
  return (
    <g>
      <rect width="150" height="118" fill="#FFE19A" />
      <circle cx="26" cy="112" r="30" fill={C.apricotDeep} />
      <path d="M26 72V60M-2 88l-8-8M54 88l9-8" stroke={C.apricotDeep} strokeWidth="6" strokeLinecap="round" />
      <path d="M92 118c-4-30 6-44 22-44 18 0 24 18 24 44z" fill={fur} />
      <path
        d="M136 104c10-6 12-20 6-30"
        stroke={fur}
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
        className={css.wag}
      />
      <g className={css.bark}>
        <path
          d="M122 56c0-20-14-30-30-30-14 0-22 8-26 16l-20 4c-6 2-6 10 0 12l22 4-14 12c-3 5 2 9 8 8l22-4c22 2 38-6 38-22z"
          fill={fur}
        />
        <path d="M46 58l22 4-12 12-10-4c-4-4-4-9 0-12z" fill={C.tomato} />
        <ellipse cx="45" cy="47" rx="7" ry="5.5" fill={C.ink} />
        <circle cx="82" cy="44" r="4" fill={C.ink} />
        <path d="M72 34c4-4 10-4 13-2" stroke={furDeep} strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M100 28c18-2 28 16 22 34-12 2-24-14-22-34z" fill={furDeep} />
      </g>
      <path d="M94 82c10 6 26 6 36-2" stroke={C.tomato} strokeWidth="7" strokeLinecap="round" fill="none" />
    </g>
  );
}

export function SmellRoom({ calm }: { calm: boolean }) {
  return (
    <g>
      <rect width="150" height="118" fill={calm ? C.icePale : '#DDE4A2'} />
      <rect y="100" width="150" height="18" fill={calm ? C.ice : '#BFC777'} />
      {calm ? (
        <g>
          <path d="M44 44h58l-6 66H50z" fill={C.steelDeep} />
          <path d="M59 56l3 42M73 56v42M87 56l-3 42" stroke={C.steel} strokeWidth="5" strokeLinecap="round" />
          <rect x="38" y="34" width="70" height="12" rx="6" fill={C.inkSoft} />
          <rect x="64" y="26" width="18" height="10" rx="5" fill={C.inkSoft} />
          <g transform="translate(126 104)">
            <path d="M0-14v-24" stroke={C.basil} strokeWidth="4" />
            <circle cx="0" cy="-48" r="6" fill={C.butter} />
            <g fill={C.coral}>
              <circle cx="0" cy="-58" r="6" />
              <circle cx="10" cy="-50" r="6" />
              <circle cx="6" cy="-40" r="6" />
              <circle cx="-6" cy="-40" r="6" />
              <circle cx="-10" cy="-50" r="6" />
            </g>
            <circle cx="0" cy="-48" r="5" fill={C.butter} />
            <path d="M-12-14h24l-4 18H-8z" fill={C.tomato} />
          </g>
          <path d="M20 24v14M13 31h14M30 52v10M25 57h10" stroke={C.iceDeep} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <path d="M50 58c-8-18 4-28 18-26 10-10 34-4 34 12 12 4 10 18 2 22z" fill={C.ink} />
          <path d="M66 34c4 6 12 6 16 0" stroke={C.inkSoft} strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M44 56h62l-6 54H50z" fill={C.steelDeep} />
          <path d="M60 66l3 34M75 66v34M90 66l-3 34" stroke={C.steel} strokeWidth="5" strokeLinecap="round" />
          <rect x="24" y="96" width="74" height="12" rx="6" fill={C.inkSoft} transform="rotate(-70 34 102)" />
          <path d="M96 48l20-14M104 52l18-4" stroke={C.white} strokeWidth="4" strokeLinecap="round" />
          <path d="M116 26l10 6-8 9z" fill={C.white} />
        </g>
      )}
    </g>
  );
}

function WashingMachine({ on }: { on: boolean }) {
  return (
    <g className={on ? css.shake : undefined}>
      <rect x="-40" y="-96" width="80" height="96" rx="9" fill={C.white} />
      <path d="M-40-74h80v-13a9 9 0 0 0-9-9h-62a9 9 0 0 0-9 9z" fill={C.steel} />
      <circle cx="26" cy="-85" r="5.5" fill={on ? C.tomato : C.basil} />
      <rect x="-31" y="-89" width="28" height="8" rx="4" fill={C.steelDeep} />
      <circle cy="-38" r="29" fill={C.steelDeep} />
      <circle cy="-38" r="22" fill={on ? '#7CCBE8' : C.night} />
      {on && (
        <g className={css.spin} style={{ transformOrigin: '0 -38px' }}>
          <path d="M0-38m-18-4a18 18 0 0 1 30-12c-8 2-10 10-18 12s-8 2-12 0z" fill={C.tomato} />
          <path d="M0-38m16 6a18 18 0 0 1-28 10c8 0 10-10 16-12s8 0 12 2z" fill={C.butter} />
        </g>
      )}
      <path
        d="M-13-50a18 18 0 0 1 9-7"
        stroke={C.white}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
        opacity=".8"
      />
    </g>
  );
}

function Clock({ x, y, hour }: { x: number; y: number; hour: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="15" fill={C.white} />
      <path d="M0 0V-10" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
      <path d="M0 0V-7" stroke={C.tomato} strokeWidth="3.5" strokeLinecap="round" transform={`rotate(${hour * 30})`} />
    </g>
  );
}

function ShakeLines({ w = 58 }: { w?: number }) {
  return (
    <g fill="none" stroke={C.white} strokeWidth="5" strokeLinecap="round" className={css.buzz}>
      <path d={`M${-w}-76c-7 8 7 14 0 22s7 14 0 22`} />
      <path d={`M${w}-76c-7 8 7 14 0 22s7 14 0 22`} />
    </g>
  );
}

export function LaundryRoom({ calm }: { calm: boolean }) {
  return (
    <g>
      <rect width="150" height="118" fill={calm ? '#FFE9B0' : '#3E4C97'} />
      <rect y="108" width="150" height="10" fill={calm ? C.butterDeep : C.night} />
      <Clock x={26} y={26} hour={calm ? 7 : 10} />
      <g transform="translate(78 112)">
        <WashingMachine on={!calm} />
        {!calm && <ShakeLines w={54} />}
      </g>
      {calm ? (
        <g transform="translate(130 110)">
          <path d="M-14-24h28l-4 24h-20z" fill={C.apricotDeep} />
          <path d="M-14-24c0-10 10-12 14-8 6-4 14 0 14 8z" fill={C.ice} />
        </g>
      ) : (
        <g fill={C.ice}>
          <circle cx="116" cy="20" r="6" className={css.float} />
          <circle cx="132" cy="38" r="4" className={css.float} style={{ animationDelay: '-.7s' }} />
          <circle cx="52" cy="14" r="4" className={css.float} style={{ animationDelay: '-1.2s' }} />
        </g>
      )}
    </g>
  );
}

export function Bedroom({ calm }: { calm: boolean }) {
  return (
    <g>
      <rect width="180" height="170" fill={calm ? '#5C74C9' : '#3E4C97'} />
      <Clock x={100} y={32} hour={10} />
      <g transform="translate(40 40)">
        <rect x="-22" y="-20" width="50" height="44" rx="6" fill={C.white} />
        <rect x="-16" y="-14" width="38" height="32" rx="3" fill={C.night} />
        <circle cx="8" cy="0" r="7" fill={C.butterPale} />
      </g>
      <path d="M0 74a14 14 0 0 1 28 0v96H0z" fill={C.apricotDeep} />
      <rect x="8" y="104" width="86" height="34" rx="16" fill={C.white} />
      <circle cx="66" cy="96" r="27" fill="#EBB48C" />
      <path d="M40 92c-6-26 22-36 36-28 14-2 20 10 18 20-10-8-22-8-32-4-8 2-14 6-22 12z" fill="#A6632F" />
      {calm ? (
        <g fill="none" stroke={C.ink} strokeWidth="3.4" strokeLinecap="round">
          <path d="M56 98c3 3 7 3 9 0M74 98c3 3 7 3 9 0M66 111c3 3 7 3 10 0" />
        </g>
      ) : (
        <g>
          <circle cx="61" cy="98" r="6.5" fill={C.white} />
          <circle cx="79" cy="98" r="6.5" fill={C.white} />
          <circle cx="62" cy="98" r="2.8" fill={C.ink} />
          <circle cx="80" cy="98" r="2.8" fill={C.ink} />
          <path
            d="M54 87l9 2M86 87l-9 2M65 113c3-4 8-4 11 0"
            fill="none"
            stroke={C.ink}
            strokeWidth="3.4"
            strokeLinecap="round"
          />
        </g>
      )}
      <path d="M20 170v-32c22-18 60-22 96-20 40 2 64 16 64 30v22z" fill={C.ice} />
      <path d="M34 134c24-10 60-14 88-10" stroke={C.white} strokeWidth="7" strokeLinecap="round" fill="none" />
      {calm && (
        <g
          fill="none"
          stroke={C.white}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={css.snooze}
        >
          <path d="M108 74h13l-13 15h13M134 40h18l-18 20h18" />
        </g>
      )}
    </g>
  );
}

export function UtilityRoom({ calm }: { calm: boolean }) {
  return (
    <g>
      <rect width="180" height="170" fill={calm ? '#FFE9B0' : '#FFD876'} />
      <rect y="150" width="180" height="20" fill={C.butterDeep} />
      <path d="M20 26h140" stroke={C.white} strokeWidth="9" strokeLinecap="round" />
      <rect x="34" y="-2" width="22" height="24" rx="4" fill={C.tomato} />
      <rect x="62" y="4" width="18" height="18" rx="4" fill={C.ice} />
      <path d="M120 22c-8-14 2-20 8-22 6 2 16 8 8 22z" fill={C.basil} />
      <g transform="translate(90 160) scale(1.18)">
        <WashingMachine on={!calm} />
        {!calm && <ShakeLines />}
      </g>
      {!calm && (
        <g fill={C.white}>
          <circle cx="34" cy="58" r="7" className={css.float} />
          <circle cx="154" cy="46" r="5" className={css.float} style={{ animationDelay: '-.8s' }} />
        </g>
      )}
    </g>
  );
}
