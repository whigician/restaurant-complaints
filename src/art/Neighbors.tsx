import { motion, useAnimate, useReducedMotion } from 'motion/react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import type { Voice } from '../lib/voice.ts';
import { useEntrance } from '../motion/Entrance.tsx';
import { useDelayed } from '../motion/useDelayed.ts';
import { C } from './palette.ts';
import { Person, type Look } from './people/Person.tsx';
import { CUSTOMER, WAITER, type Stance } from './people/poses.ts';
import { BUILDING_SPOTS, type Trouble } from './spots.ts';
import css from './Neighbors.module.css';

/** Scenes for the warm-up: the same building, before and after each reply. */

const wall = '#FF9E8C';
const wallDeep = '#F08573';

interface FrameProps {
  x: number;
  y: number;
  w: number;
  h: number;
  calm: boolean;
  active?: boolean;
  /** Goes up with every wrong answer, and the trouble in the active window gets worse. */
  fuss?: number;
  /** Its turn when the blinds go up. */
  order: number;
  children: (calm: boolean) => ReactNode;
  /** Noise and smells that leave through the window. */
  out?: ReactNode;
}

/** A window with a roller blind. What changes inside changes behind it. */
function Frame({ x, y, w, h, calm, active, fuss = 0, order, children, out }: FrameProps) {
  const clip = useId();
  const at = useEntrance(0.09, 0.2);
  const still = useReducedMotion();
  const inside = useDelayed(calm, still ? 0 : 330);
  const [blind, animate] = useAnimate<SVGGElement>();
  const frame = useRef<SVGGElement>(null);

  const opened = useRef(false);
  const delay = at(order + 2);
  useEffect(() => {
    if (!blind.current) return;
    const up = -h - 8;
    const move = !opened.current
      ? animate(blind.current, { y: [0, up] }, { duration: 0.6, delay, ease: [0.5, 0, 0.2, 1] })
      : animate(
          blind.current,
          { y: [up, 0, 0, up] },
          { duration: 1, times: [0, 0.3, 0.42, 1], ease: ['easeIn', 'linear', [0.5, 0, 0.2, 1]] },
        );
    void move.then(() => {
      opened.current = true;
    });
    return () => move.complete();
  }, [animate, blind, calm, delay, h]);

  const last = useRef(fuss);
  useEffect(() => {
    if (fuss === last.current) return;
    last.current = fuss;
    if (!active || still) return;
    frame.current?.animate(
      [
        'none',
        'translate(-5px, 1px) rotate(-1.4deg)',
        'translate(5px, -2px) rotate(1.3deg)',
        'translate(-3px, 1px)',
        'none',
      ].map((transform) => ({ transform })),
      { duration: 170, iterations: 3 },
    );
  }, [active, fuss, still]);

  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={clip}>
        <rect width={w} height={h} rx="8" />
      </clipPath>
      <g ref={frame} className={css.frame}>
        {active && (
          <rect className={css.pulse} x="-17" y="-17" width={w + 34} height={h + 34} rx="22" fill={C.butter} />
        )}
        <rect x="-9" y="-9" width={w + 18} height={h + 18} rx="14" fill={C.white} />
        <g clipPath={`url(#${clip})`}>
          {children(inside)}
          <g ref={blind}>
            <rect width={w} height={h + 4} fill={C.icePale} />
            <path
              d={Array.from({ length: Math.floor(h / 15) }, (_, slat) => `M0 ${(slat + 1) * 15}H${w}`).join('')}
              stroke={C.ice}
              strokeWidth="2.5"
            />
            <rect y={h - 6} width={w} height="10" fill={C.iceDeep} />
            <circle cx={w / 2} cy={h - 1} r="5" fill={C.white} />
          </g>
        </g>
        <rect x="-17" y={h + 5} width={w + 34} height="12" rx="4" fill={C.white} />
        <rect x="-11" y={h + 17} width={w + 22} height="5" fill={wallDeep} />
        {!calm && out}
      </g>
    </g>
  );
}

function Note({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className={css.float} style={{ animationDelay: `${delay}s` }}>
        <ellipse cx="0" cy="16" rx="8" ry="6.5" transform="rotate(-18 0 16)" fill={C.white} />
        <path
          d="M7 14V-14c6 6 14 4 14 14"
          fill="none"
          stroke={C.white}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
}

function MusicRoom({ calm }: { calm: boolean }) {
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

function DogRoom({ calm }: { calm: boolean }) {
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

function SmellRoom({ calm }: { calm: boolean }) {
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

function LaundryRoom({ calm }: { calm: boolean }) {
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

function Car({ color, deep }: { color: string; deep: string }) {
  return (
    <g>
      <ellipse cy="1" rx="78" ry="6" fill={C.ink} opacity=".18" />
      <path d="M-48-44l14-26c2-4 6-6 10-6h48c4 0 8 2 10 6l14 26z" fill={deep} />
      <path d="M-34-46l10-20h48l10 20z" fill={C.icePale} />
      <path d="M-68-10v-22c0-8 6-14 14-14H54c8 0 14 6 14 14v22c0 4-3 6-6 6H-62c-3 0-6-2-6-6z" fill={color} />
      <rect x="-22" y="-26" width="44" height="12" rx="4" fill={C.white} />
      <circle cx="-50" cy="-28" r="8" fill={C.butterPale} />
      <circle cx="50" cy="-28" r="8" fill={C.butterPale} />
      <rect x="-62" y="-6" width="24" height="10" rx="4" fill={C.ink} />
      <rect x="38" y="-6" width="24" height="10" rx="4" fill={C.ink} />
    </g>
  );
}

/** The red car leaves, the door goes up, and the tenant's own car can finally come out. */
function Garage({ calm, active, fuss }: { calm: boolean; active: boolean; fuss: number }) {
  const clip = useId();
  const drive = { type: 'spring', stiffness: 38, damping: 11 } as const;
  return (
    <g transform="translate(266 470)">
      <clipPath id={clip}>
        <rect width="160" height="174" />
      </clipPath>
      {active && <rect className={css.pulse} x="-19" y="-19" width="198" height="196" rx="20" fill={C.butter} />}
      <path d="M-11 174V-1a10 10 0 0 1 10-10h162a10 10 0 0 1 10 10v175z" fill={C.white} />
      <g clipPath={`url(#${clip})`}>
        <rect width="160" height="174" fill={C.night} />
        <motion.g
          initial={false}
          animate={{ y: calm ? 0 : 6, scale: calm ? 1 : 0.94 }}
          transition={{ ...drive, delay: calm ? 1 : 0 }}
        >
          <g transform="translate(80 150) scale(.82)">
            <Car color={C.teal} deep={C.tealDeep} />
            <motion.g
              initial={false}
              animate={{ opacity: calm ? [0, 0, 0.75, 0.1, 0.75, 0] : 0 }}
              transition={{ duration: 2.2, times: [0, 0.6, 0.66, 0.74, 0.8, 1] }}
              fill={C.butterPale}
            >
              <circle cx="-50" cy="-28" r="20" />
              <circle cx="50" cy="-28" r="20" />
            </motion.g>
          </g>
        </motion.g>
        <path d="M0 154h160v20H0z" fill={C.steelDeep} />
        <motion.g
          initial={false}
          animate={{ y: calm ? -148 : 0 }}
          transition={{ duration: 0.9, delay: calm ? 0.55 : 0, ease: [0.5, 0, 0.2, 1] }}
        >
          <rect width="160" height="174" fill={C.ice} />
          <path d="M0 28h160M0 56h160M0 84h160M0 112h160M0 140h160M0 172h160" stroke={C.iceDeep} strokeWidth="3" />
          <g transform="translate(80 50)">
            <circle r="24" fill={C.white} />
            <circle r="18" fill="none" stroke={C.tomato} strokeWidth="7" />
            <path d="M-13-13l26 26" stroke={C.tomato} strokeWidth="7" />
          </g>
        </motion.g>
        <motion.g
          initial={false}
          animate={{ x: calm ? [0, -9, 230] : 0 }}
          transition={{ duration: 0.85, times: [0, 0.22, 1], ease: ['easeOut', [0.6, 0, 0.9, 0.6]] }}
        >
          <g key={fuss} transform="translate(74 172)" className={active && fuss > 0 ? css.honk : undefined}>
            <Car color={C.tomato} deep={C.tomatoDeep} />
          </g>
        </motion.g>
      </g>
    </g>
  );
}

function Sky({ w, calm }: { w: number; calm: boolean }) {
  return (
    <g>
      <circle cx={w - 64} cy="14" r="25" fill={C.butterPale} />
      <circle cx={w - 54} cy="6" r="22" fill="var(--field, #8FB6F2)" />
      <g fill={C.white} opacity={calm ? 1 : 0.85}>
        <circle cx="22" cy="26" r="4" />
        <circle cx="206" cy="18" r="4" />
        <circle cx={w / 2 + 26} cy="34" r="3" />
        <circle cx="4" cy="120" r="3" />
        <circle cx={w - 4} cy="84" r="4" />
      </g>
    </g>
  );
}

function Tick({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={css.tick}>
        <circle r="17" fill={C.basilDeep} stroke={C.white} strokeWidth="4" />
        <path
          d="M-7 0l5 6 9-11"
          fill="none"
          stroke={C.white}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
}

function Facade() {
  return (
    <g>
      <path d="M92 62V28h56v34z" fill={wallDeep} />
      <rect x="84" y="20" width="72" height="13" rx="4" fill={C.white} />
      <path d="M344 62V10M328 20h32M334 32h20" stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
      <rect x="30" y="70" width="430" height="570" fill={wall} />
      <rect x="16" y="56" width="458" height="24" rx="6" fill={C.white} />
      <rect x="30" y="80" width="430" height="8" fill={wallDeep} />
      <rect x="30" y="436" width="430" height="10" fill={C.white} />
      <rect x="30" y="446" width="430" height="6" fill={wallDeep} />
    </g>
  );
}

interface BuildingProps {
  solved: ReadonlySet<string>;
  active?: string;
  fuss: number;
}

export function Building({ solved, active, fuss }: BuildingProps) {
  const spot = BUILDING_SPOTS;
  const is = (id: Trouble) => solved.has(id);
  const view = (id: Trouble) => ({ ...spot[id], calm: is(id), active: active === id, fuss });
  return (
    <svg viewBox="0 0 490 640" aria-hidden="true" className={css.building}>
      <Sky w={490} calm={solved.size === 5} />
      <Facade />
      <Frame
        {...view('music')}
        order={0}
        out={
          <>
            <Note x={-26} y={-6} s={0.9} />
            <Note x={150} y={-20} s={0.7} delay={-0.8} />
          </>
        }
      >
        {(calm) => <MusicRoom calm={calm} />}
      </Frame>
      <Frame
        {...view('dog')}
        order={1}
        out={
          <path
            className={css.buzz}
            d="M20 22c-8 14-8 34 0 48M4 12c-12 20-12 46 0 68"
            fill="none"
            stroke={C.tomato}
            strokeWidth="6"
            strokeLinecap="round"
          />
        }
      >
        {(calm) => <DogRoom calm={calm} />}
      </Frame>
      <Frame
        {...view('smell')}
        order={2}
        out={
          <g fill="none" stroke="#7E9B2E" strokeWidth="7" strokeLinecap="round" className={css.fumes}>
            <path pathLength="1" d="M50 34c-14-15 13-24 0-42s8-22 2-34" />
            <path pathLength="1" d="M78 30c-14-17 13-27 0-46s9-24 1-38" />
            <path pathLength="1" d="M106 34c-14-15 13-24 0-42s8-22 2-34" />
          </g>
        }
      >
        {(calm) => <SmellRoom calm={calm} />}
      </Frame>
      <Frame {...view('laundry')} order={3}>
        {(calm) => <LaundryRoom calm={calm} />}
      </Frame>
      <Garage calm={is('garage')} active={active === 'garage'} fuss={fuss} />

      <g transform="translate(92 470)">
        <path d="M-10 170V50a60 60 0 0 1 120 0v120z" fill={C.white} />
        <path d="M2 170V50a48 48 0 0 1 96 0v120z" fill={C.basilDeep} />
        <path d="M14 60a36 36 0 0 1 72 0v8H14z" fill={C.butter} />
        <path d="M50 24v44" stroke={C.basilDeep} strokeWidth="5" />
        <rect x="16" y="82" width="30" height="66" rx="5" fill={C.basil} />
        <rect x="54" y="82" width="30" height="66" rx="5" fill={C.basil} />
        <circle cx="84" cy="116" r="5" fill={C.butter} />
        <rect x="-18" y="160" width="136" height="10" fill={C.steel} />
      </g>

      {Object.entries(spot).map(([id, box]) => is(id as Trouble) && <Tick key={id} x={box.x + box.w} y={box.y} />)}
    </svg>
  );
}

function Bedroom({ calm }: { calm: boolean }) {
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

function UtilityRoom({ calm }: { calm: boolean }) {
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

/** Everything in the doorway, except the person, who may reach out of it. */
function Doorway({ x, children }: { x: number; children: ReactNode }) {
  const clip = useId();
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-11 640V424a99 99 0 0 1 198 0v216z" fill={C.white} />
      <path d="M0 640V424a88 88 0 0 1 176 0v216z" fill={C.basilDeep} />
      <path d="M0 640V424a88 88 0 0 1 22-58v274z" fill="#17523A" />
      <clipPath id={clip}>
        <path d="M-60 300h296v340H-60z" />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <g transform="translate(88 640) scale(1.06)">{children}</g>
      </g>
    </g>
  );
}

const WILSON: Look = {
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

const SIMGE: Look = {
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

/** What the two of them do in each part of the talk: [Wilson speaking, Simge answering]. */
const TALK: Record<string, readonly [wilson: Stance, simge: Stance]> = {
  hello: [CUSTOMER.calling, CUSTOMER.happy],
  topic: [CUSTOMER.explaining, CUSTOMER.worried],
  when: [CUSTOMER.worried, WAITER.sorry],
  morning: [CUSTOMER.asking, CUSTOMER.explaining],
  timer: [CUSTOMER.asking, CUSTOMER.grateful],
  goodbye: [CUSTOMER.grateful, CUSTOMER.happy],
};

interface TwoFlatsProps {
  calm: boolean;
  /** The part of the talk on screen, and whether Simge has answered it. */
  part: string;
  answered: boolean;
  fuss: number;
  speaking: 'prompt' | 'reply' | null;
  voice: Voice | null;
}

/** Part two: Wilson cannot sleep, because of the machine on the other side of the wall. */
export function TwoFlats({ calm, part, answered, fuss, speaking, voice }: TwoFlatsProps) {
  const [wilson, simge] = TALK[part] ?? TALK['hello']!;
  const lips = (who: 'prompt' | 'reply') => (speaking === who ? (voice ?? true) : null);
  return (
    <svg viewBox="0 0 490 640" aria-hidden="true" className={css.building}>
      <Sky w={490} calm={calm} />
      <rect x="30" y="60" width="430" height="580" fill={wall} />
      <rect x="16" y="46" width="458" height="24" rx="6" fill={C.white} />
      <rect x="30" y="70" width="430" height="8" fill={wallDeep} />
      <Frame x={52} y={102} w={180} h={170} calm={calm} order={0}>
        {(quiet) => <Bedroom calm={quiet} />}
      </Frame>
      <Frame x={260} y={102} w={180} h={170} calm={calm} order={1} fuss={fuss} active={false}>
        {(quiet) => <UtilityRoom calm={quiet} />}
      </Frame>
      <Doorway x={54}>
        <Person look={WILSON} stance={wilson} voice={lips('prompt')} listening={speaking === 'reply'} />
      </Doorway>
      <Doorway x={262}>
        <Person
          look={SIMGE}
          stance={answered ? simge : CUSTOMER.calm}
          voice={lips('reply')}
          listening={speaking === 'prompt'}
        />
      </Doorway>
    </svg>
  );
}
