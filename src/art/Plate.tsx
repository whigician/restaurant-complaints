import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type TargetAndTransition,
} from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { mouthAt, type Voice } from '../lib/voice.ts';
import { useEntrance } from '../motion/Entrance.tsx';
import { IMPACT, jolt, LIFT } from '../motion/jolt.ts';
import { Spring } from '../motion/spring.ts';
import { paper, settle, travel } from '../motion/springs.ts';
import { Snowflake, Steam } from './Food.tsx';
import { C } from './palette.ts';
import { mouthShape } from './people/rig.ts';
import css from './Plate.module.css';
import { Gingham } from './Restaurant.tsx';

/** The outline of a plate that is also a speech bubble. The lesson's emblem. */
const BUBBLE = 'M-131 247A280 280 0 1 0-242 140C-240 214-262 262-292 300c62 0 118-14 161-53z';

function Noodles() {
  return (
    <g fill="none" strokeWidth="16" strokeLinecap="round">
      <circle r="138" fill={C.pastaDeep} stroke={C.pastaDeep} />
      <circle cx="3" cy="-2" r="136" stroke={C.pasta} strokeDasharray="230 44 170 40 250 60" />
      <circle cx="-4" cy="3" r="117" stroke={C.pastaLight} strokeDasharray="180 34 240 40 120 36" />
      <circle cx="3" cy="4" r="99" stroke={C.pasta} strokeDasharray="210 40 150 34 90 40" transform="rotate(70)" />
      <circle cx="-3" cy="-3" r="81" stroke={C.pastaLight} strokeDasharray="160 34 200 36" transform="rotate(150)" />
      <circle cx="2" cy="2" r="63" stroke={C.pasta} strokeDasharray="130 30 150 34" transform="rotate(20)" />
      <path d="M-150 40C-176-34-120-132-36-146" stroke={C.pastaLight} />
      <path d="M148-30c18 74-26 150-104 168" stroke={C.pasta} />
      <path d="M-96 112c40 44 110 50 152 20" stroke={C.pastaLight} />
    </g>
  );
}

function Sauce({ hot }: { hot: boolean }) {
  return (
    <>
      <path
        d="M-84-30c-14-46 42-70 78-52 30-34 92-14 84 32 40 18 24 76-16 74-12 42-74 46-96 14-44 14-84-28-50-68z"
        fill={C.tomato}
      />
      <path d="M-52-36c6-20 28-26 44-20" fill="none" stroke="#F8886F" strokeWidth="9" strokeLinecap="round" />
      {[
        { turn: 'rotate(-24 -20 -10)', x: -78, y: -30, w: 112 },
        { turn: 'rotate(16 20 26)', x: -34, y: 8, w: 118 },
      ].map(({ turn, x, y, w }) => (
        <g key={turn} transform={turn}>
          <rect x={x} y={y} width={w} height="38" rx="17" fill="#D98B45" />
          <rect x={x + 8} y={y + 6} width={w - 16} height="24" rx="12" fill={hot ? '#F3C795' : C.blush} />
        </g>
      ))}
    </>
  );
}

function Basil() {
  return (
    <>
      <path d="M66-74c30-34 74-22 80-18-2 32-38 60-80 18z" fill={C.basil} />
      <path d="M66-74c24-2 48-8 66-14" fill="none" stroke={C.basilDeep} strokeWidth="4" strokeLinecap="round" />
      <path d="M58-84c-10-42 20-66 28-68 18 22 16 58-28 68z" fill="#43A56E" />
    </>
  );
}

function CherryTomato() {
  return (
    <>
      <circle cx="-98" cy="54" r="21" fill={C.tomato} />
      <circle cx="-104" cy="48" r="5" fill="#FBB4A5" />
    </>
  );
}

function Crockery({ hot }: { hot: boolean }) {
  const ring = hot ? C.tomato : C.iceDeep;
  return (
    <>
      <path d={BUBBLE} fill={C.white} />
      <circle r="250" fill="none" stroke={ring} strokeWidth="7" />
      <circle r="236" fill="none" stroke={ring} strokeWidth="2.5" />
      <circle r="188" fill={hot ? C.butterPale : '#DCF0F8'} />
      <circle r="176" fill={hot ? '#FFF8E2' : '#EEF8FC'} />
    </>
  );
}

/** How long the plate falls, in seconds. */
const FALL = 0.3;

/**
 * A plate that is put down rings on its rim: it leans in a direction that goes round faster and
 * faster while the lean dies out. These are the two halves of that lean over time.
 */
const RING = Array.from({ length: 34 }, (_, step) => {
  const time = step / 33;
  const lean = 11 * Math.exp(-3.6 * time) * (1 - time);
  const round = 2 * Math.PI * (2.1 * time + 3.4 * time * time);
  return [lean * Math.cos(round), lean * Math.sin(round)] as const;
});

function Layer({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="-470 -470 940 940" aria-hidden="true">
      {children}
    </svg>
  );
}

export type Hold = 'rest' | 'up' | 'pressed';

/** How the plate answers the pointer: it is picked up a little, and pushed into the cloth. */
const HOLDS: Record<Hold, { plate: TargetAndTransition; shadow: TargetAndTransition }> = {
  rest: { plate: { scale: 1, y: 0 }, shadow: { x: 0, y: 0 } },
  up: { plate: { scale: 1.045, y: '-1%' }, shadow: { x: '-1.6%', y: '2.6%' } },
  pressed: { plate: { scale: 0.965, y: 0 }, shadow: { x: '0.8%', y: '-1.2%' } },
};

/** Fork and knife are laid from the side of the guest, which is the bottom of the slide. */
const laid = (delay: number) => ({
  ...travel,
  delay,
  rotate: { ...paper, delay },
  opacity: { duration: 0.1, delay },
});

/**
 * The cover: a round table from above, laid for one, with a plate that has something to say.
 * Every object is a layer of its own, so the table can be laid in front of you and tilts with the pointer.
 */
export function CoverTable({ voice, hold }: { voice: Voice | boolean | null; hold: Hold }) {
  const start = useEntrance()(0);
  const still = useReducedMotion();
  const hit = start + IMPACT;

  // The table leans towards the pointer.
  const tiltX = useSpring(0, { stiffness: 55, damping: 13 });
  const tiltY = useSpring(0, { stiffness: 55, damping: 13 });
  useEffect(() => {
    if (still) return;
    const lean = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      tiltX.set((0.5 - event.clientY / innerHeight) * 13);
      tiltY.set((event.clientX / innerWidth - 0.5) * 15);
    };
    window.addEventListener('pointermove', lean);
    return () => window.removeEventListener('pointermove', lean);
  }, [still, tiltX, tiltY]);
  const shadowX = useTransform(tiltY, (degrees) => -degrees * 1.1);
  const shadowY = useTransform(tiltX, (degrees) => degrees * 1.1);

  // The plate speaks: it swells and rocks with every syllable.
  const swell = useMotionValue(1);
  const rock = useMotionValue(0);
  const mouth = useRef(new Spring(0, 420, 24));
  useAnimationFrame((time, delta) => {
    if (still) return;
    const open = !voice ? 0 : voice === true ? 0.5 + 0.5 * Math.sin(time / 55) : mouthShape(mouthAt(voice))[0];
    const now = mouth.current.step(open, delta / 1000);
    swell.set(1 + now * 0.045);
    rock.set(now * Math.sin(time / 130) * 2.4);
  });

  return (
    <motion.div className={css.table} style={{ rotateX: tiltX, rotateY: tiltY }}>
      <motion.div
        className={css.layer}
        initial={{ scale: 0.25, rotate: -75, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{
          type: 'spring',
          stiffness: 85,
          damping: 11.5,
          delay: start,
          opacity: { duration: 0.1, delay: start },
        }}
      >
        <Layer>
          <defs>
            <Gingham id="cover-cloth" size={52} />
          </defs>
          <circle cx="-14" cy="20" r="462" fill="var(--field-deep)" />
          {/* The lace arrives a little later than the cloth it hangs on. */}
          <motion.circle
            r="440"
            fill="none"
            stroke="#F6FCFE"
            strokeWidth="50"
            strokeLinecap="round"
            strokeDasharray="0 40.66"
            initial={{ rotate: -26 }}
            animate={{ rotate: 0 }}
            transition={{ type: 'spring', stiffness: 60, damping: 6, delay: start }}
          />
          <circle r="442" fill="url(#cover-cloth)" />
        </Layer>
      </motion.div>

      <motion.div
        className={css.layer}
        style={{ z: 12 }}
        initial={{ y: '58%', rotate: -16, opacity: 0 }}
        animate={{ y: 0, rotate: 0, opacity: 1 }}
        transition={laid(start + 0.32)}
      >
        <Layer>
          <motion.g {...jolt(20, hit)}>
            <g transform="translate(-346 -18) rotate(-7)">
              <path
                d="M-24-164h48v86c0 22-10 32-16 38v210a8 8 0 0 1-16 0V-40c-6-6-16-16-16-38z"
                fill="#3F88B0"
                opacity=".35"
                transform="translate(-9 12)"
              />
              <g fill={C.butterDeep}>
                <rect x="-24" y="-164" width="10" height="92" rx="5" />
                <rect x="-5" y="-164" width="10" height="92" rx="5" />
                <rect x="14" y="-164" width="10" height="92" rx="5" />
                <path d="M-24-90h48v12c0 22-10 32-16 38v204a8 8 0 0 1-16 0V-40c-6-6-16-16-16-38z" />
              </g>
            </g>
          </motion.g>
        </Layer>
      </motion.div>

      <motion.div
        className={css.layer}
        style={{ z: 12 }}
        initial={{ y: '58%', rotate: 16, opacity: 0 }}
        animate={{ y: 0, rotate: 0, opacity: 1 }}
        transition={laid(start + 0.4)}
      >
        <Layer>
          <motion.g {...jolt(-20, hit + 0.02)}>
            <g transform="translate(330 8) rotate(6)">
              <path
                d="M-14-166c32 22 36 98 28 170v166a14 14 0 0 1-28 0z"
                fill="#3F88B0"
                opacity=".35"
                transform="translate(-9 12)"
              />
              <path d="M-14-166c32 22 36 98 28 170h-28z" fill={C.pastaLight} />
              <path d="M-14-2h26v166a13 13 0 0 1-26 0z" fill={C.butterDeep} />
            </g>
          </motion.g>
        </Layer>
      </motion.div>

      <motion.div
        className={css.layer}
        style={{ z: 34 }}
        initial={{ x: '28%', y: '-30%', scale: 1.25, opacity: 0 }}
        animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
        transition={{ ...settle, delay: start + 0.3, opacity: { duration: 0.1, delay: start + 0.3 } }}
      >
        <Layer>
          <motion.g {...jolt(13, hit + 0.04)}>
            <g transform="translate(236 -298)">
              <circle cx="-8" cy="11" r="62" fill="#3F88B0" opacity=".35" />
              <circle r="60" fill={C.white} />
              <circle r="50" fill="#93D5EE" />
              <motion.g
                initial={{ rotate: -160 }}
                animate={{ rotate: 0 }}
                transition={{ type: 'spring', stiffness: 14, damping: 2.4, delay: hit }}
              >
                <g transform="translate(10 6)" className={css.lemon}>
                  <circle r="27" fill="#FFD23F" />
                  <circle r="21" fill="#FFF3C4" />
                  <path d="M0-21V21M-18-10.5 18 10.5M-18 10.5 18-10.5" stroke="#FFD23F" strokeWidth="4" />
                </g>
              </motion.g>
              <path d="M-36-18a42 42 0 0 1 22-20" fill="none" stroke={C.white} strokeWidth="6" strokeLinecap="round" />
            </g>
          </motion.g>
        </Layer>
      </motion.div>

      <motion.div className={css.layer} style={{ x: shadowX, y: shadowY }}>
        <motion.div
          className={css.lift}
          initial={{ x: '-13%', y: '17%', scale: 1.12, opacity: 0 }}
          animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
          transition={{ duration: FALL, ease: [0.5, 0, 0.9, 0.5], delay: hit - FALL }}
        >
          <motion.div className={css.lift} animate={HOLDS[hold].shadow} transition={settle}>
            <Layer>
              <path d={BUBBLE} fill="#3F88B0" opacity=".4" transform="translate(-18 34) scale(.98)" />
            </Layer>
          </motion.div>
        </motion.div>
      </motion.div>

      <motion.div
        className={css.layer}
        style={{ z: 22 }}
        initial={{ y: '-9%', scale: 1.55, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        transition={{
          duration: FALL,
          ease: [0.5, 0, 0.9, 0.5],
          delay: hit - FALL,
          opacity: { duration: 0.08, delay: hit - FALL },
        }}
      >
        <motion.div
          className={css.lift}
          animate={{ rotateX: RING.map(([x]) => x), rotateY: RING.map(([, y]) => y) }}
          transition={{ duration: 1.25, ease: 'linear', delay: hit }}
        >
          <motion.div className={css.lift} animate={HOLDS[hold].plate} transition={settle}>
            <motion.div className={css.lift} style={{ scale: swell, rotate: rock }}>
              <div className={voice ? css.lift : css.shiver}>
                <Layer>
                  <g transform="translate(-6 16) scale(.98)">
                    <Crockery hot={false} />
                  </g>
                </Layer>
                <div className={css.food}>
                  <Layer>
                    <g transform="translate(-6 16) scale(.98)">
                      {/* The noodles were turning with the hand that put them down, and need longer to stop. */}
                      <motion.g
                        initial={{ rotate: -105 }}
                        animate={{ rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 46, damping: 6.5, delay: hit - FALL }}
                      >
                        <Noodles />
                      </motion.g>
                      <motion.g
                        animate={{ scale: [1, 1.16, 0.93, 1.05, 0.985, 1], rotate: [0, 9, -6, 3, -1, 0] }}
                        transition={{ duration: 0.95, ease: 'easeInOut', delay: hit }}
                      >
                        <Sauce hot={false} />
                      </motion.g>
                      <motion.g
                        style={{ transformBox: 'view-box', originX: '66px', originY: '-74px' }}
                        animate={{ rotate: [0, -34, 20, -10, 4, 0], scale: [1, 1.12, 1, 1, 1, 1] }}
                        transition={{ duration: 1.2, ease: 'easeInOut', delay: hit + 0.03 }}
                      >
                        <Basil />
                      </motion.g>
                      <motion.g
                        animate={{ x: [0, -12, 6, 0], y: [0, 13, -3, 0] }}
                        transition={{ duration: 0.8, ease: 'easeInOut', delay: hit + 0.02 }}
                      >
                        <CherryTomato />
                      </motion.g>
                    </g>
                  </Layer>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>

      <div className={css.layer}>
        <Layer>
          {[
            { x: -246, y: -268, size: 1.25 },
            { x: 226, y: 330, size: 1 },
          ].map(({ x, y, size }, index) => (
            <motion.g
              key={x}
              initial={{ x: 0, y: 0, scale: 0 }}
              animate={{ x, y, scale: 1 }}
              transition={{ type: 'spring', stiffness: 60, damping: 10, delay: hit + index * 0.05 }}
            >
              <Snowflake x={0} y={0} size={size} />
            </motion.g>
          ))}
          {voice && (
            <g className={css.sound} fill="none" stroke={C.ink} strokeWidth="11" strokeLinecap="round">
              <path d="M-318 268a52 52 0 0 0 18 58" />
              <path d="M-350 252a90 90 0 0 0 30 102" />
              <path d="M-382 236a128 128 0 0 0 42 146" />
            </g>
          )}
        </Layer>
      </div>
    </motion.div>
  );
}

/** The end of the meal, from above: a covered plate is put down, and the cover comes off. */
export function ServedTable({ hot }: { hot: boolean }) {
  return (
    <svg viewBox="-470 -470 940 940" aria-hidden="true">
      <defs>
        <Gingham id="finish-cloth" size={52} />
      </defs>
      <circle cx="-14" cy="20" r="462" fill="var(--field-deep)" />
      <motion.circle
        r="440"
        fill="none"
        stroke="#F6FCFE"
        strokeWidth="50"
        strokeLinecap="round"
        strokeDasharray="0 40.66"
        initial={{ rotate: -30 }}
        animate={{ rotate: 0 }}
        transition={{ type: 'spring', stiffness: 40, damping: 6, delay: 0.2 }}
      />
      <circle r="442" fill="url(#finish-cloth)" />
      <motion.g
        initial={{ scale: 1.5, opacity: 0 }}
        animate={{ scale: 1.08, opacity: 1 }}
        transition={{ duration: 0.28, delay: 0.42, ease: [0.5, 0, 0.9, 0.5], opacity: { duration: 0.1, delay: 0.42 } }}
      >
        <g transform="translate(0 -10)">
          <path d={BUBBLE} fill={hot ? C.tomatoDeep : '#3F88B0'} opacity=".4" transform="translate(-12 18)" />
          <motion.g {...jolt(0, 0.7)} animate={{ rotate: [0, 3, -2, 1, 0], scale: [1, 0.98, 1.015, 1] }}>
            <Crockery hot={hot} />
            <motion.g
              initial={{ rotate: -70 }}
              animate={{ rotate: 0 }}
              transition={{ type: 'spring', stiffness: 40, damping: 6, delay: LIFT }}
            >
              <Noodles />
            </motion.g>
            <motion.g
              animate={{ scale: [0.86, 1.1, 0.96, 1.02, 1] }}
              transition={{ duration: 0.9, ease: 'easeInOut', delay: LIFT }}
            >
              <Sauce hot={hot} />
            </motion.g>
            <Basil />
            <CherryTomato />
            {hot && (
              <g opacity=".5">
                <Steam y={48} scale={2.7} />
              </g>
            )}
          </motion.g>
          {/* The cover, seen from above: up it goes, towards you and away. */}
          <motion.g
            animate={{ scale: [1, 0.97, 1.7], x: [0, 0, 330], y: [0, 0, -420], opacity: [1, 1, 0] }}
            transition={{
              duration: 0.62,
              times: [0, 0.22, 1],
              ease: ['easeOut', [0.5, 0, 0.8, 0.6]],
              delay: LIFT - 0.14,
            }}
          >
            <circle r="236" fill={C.steelDeep} />
            <circle r="222" fill={C.steel} />
            <circle r="150" fill="none" stroke={C.steelDeep} strokeWidth="7" />
            <path
              d="M-172-92a196 196 0 0 1 106-96"
              fill="none"
              stroke={C.white}
              strokeWidth="16"
              strokeLinecap="round"
            />
            <circle cx="-5" cy="8" r="42" fill={C.steelDeep} />
            <circle r="38" fill={C.white} />
          </motion.g>
        </g>
      </motion.g>
    </svg>
  );
}
