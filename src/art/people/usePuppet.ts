import { useAnimationFrame, useReducedMotion } from 'motion/react';
import { useLayoutEffect, useRef, type RefObject } from 'react';
import { mouthAt, wordAt, type Voice } from '../../lib/voice.ts';
import { useGaze, type Sight } from '../../motion/useGaze.ts';
import { useParts, type Parts } from '../../motion/useParts.ts';
import { mouthShape, Rig, type Pose } from './rig.ts';

export interface Life {
  /** Set while this person speaks. True means "speaking, but with nothing to read the lips from". */
  voice?: Voice | boolean | null;
  /** Nods now and then while the other person speaks. */
  listening?: boolean;
  /** Looks at the pointer when it moves. */
  curious?: boolean;
  /** Something that moves by itself. While it is there, all eyes are on it. */
  watch?: RefObject<Sight | null>;
  /** How far the free arm swings to the front, from -1 to 1, in step with the legs. */
  swing?: RefObject<number>;
  /** Which way the body faces: right (1), us (0) or left (-1). Without it, right. */
  view?: RefObject<number>;
  /** Seconds to wait before coming up from behind the table. Leave out to be there from the start. */
  enter?: number;
}

/** Far enough down to be out of sight, hair and hats included. */
const BELOW = 310;

/** Breath runs from -1 to 1; lids close from 1 to 0 in a blink; `view` is explained at Life. */
export type Draw = (parts: Parts, at: Pose, breath: number, lids: number, view: number) => void;

const BLINK = 0.17;

/** Moves the lips to the voice. Long words carry the beat: the head dips, the brows lift, the hand marks it. */
function speak(voice: Voice, puppet: Rig, target: Pose, said: { line: string; word: number }): void {
  [target.open, target.wide] = mouthShape(mouthAt(voice));
  if (said.line !== voice.id) Object.assign(said, { line: voice.id, word: -1 });
  const word = wordAt(voice);
  if (word <= said.word) return;
  said.word = word;
  const length = voice.timing.words[word * 2 + 1]! - voice.timing.words[word * 2]!;
  const beat = Math.min(length / 0.4, 1.2);
  if (beat <= 0.45) return;
  puppet.kick('nod', 34 * beat);
  puppet.kick('brows', 5 * beat);
  puppet.kick('nearY', -95 * beat);
  puppet.kick('tilt', (word % 2 ? 1 : -1) * 16 * beat);
  puppet.kick('rise', -14 * beat);
}

/** Speaking, with nothing to read the lips from. */
function mumble(target: Pose, now: number): void {
  target.open = 0.35 + 0.35 * Math.sin(now * 19) * Math.sin(now * 7.3);
}

/** A nod now and then, for somebody who listens. */
function nodAlong(puppet: Rig, state: { nodAt: number }, now: number): void {
  if (now <= state.nodAt) return;
  state.nodAt = now + 1.6 + Math.random() * 1.9;
  puppet.kick('nod', 62);
}

/** Turns the eyes to something, and the head a little too. Closed eyes stay closed. */
function lookAt(sight: Sight | null, target: Pose): void {
  if (!sight || target.eyes <= 0.5) return;
  const { x, y } = sight;
  Object.assign(target, { lookX: x, lookY: y, turn: target.turn * 0.6 + x * 0.45, nod: target.nod + y * 2.5 });
}

/** The free arm goes with the legs. */
function swingArm(amount: number, target: Pose): void {
  target.farX += amount * 24;
  target.farY -= Math.abs(amount) * 7;
}

/** Turns the body towards `facing`. Past the front, the near side becomes the far one. */
function turnTo(facing: number, puppet: Rig, state: { view: number; blinkAt: number }, now: number): void {
  if (facing < 0 !== state.view < 0) puppet.mirror();
  // Nobody turns their head without a blink.
  if (Math.abs(facing) < 0.6 && Math.abs(state.view) >= 0.6) state.blinkAt = now;
  state.view = facing;
}

/** How far the lids are open, and when they close next. */
function blink(state: { blinkAt: number }, now: number): number {
  if (now > state.blinkAt + BLINK) state.blinkAt = now + (Math.random() < 0.18 ? 0.09 : 1.4 + Math.random() * 3.6);
  return now > state.blinkAt ? Math.abs(Math.cos(((now - state.blinkAt) / BLINK) * Math.PI)) : 1;
}

/**
 * Brings a drawing to life: carries it from pose to pose, and adds what nobody has to ask for,
 * like breathing, blinking and moving the lips to the voice.
 */
export function usePuppet(
  root: RefObject<SVGGElement | null>,
  pose: Pose,
  { voice, listening, curious = false, watch, swing, view, enter }: Life,
  draw: Draw,
) {
  const still = useReducedMotion();
  const parts = useParts(root);
  const rig = useRef<Rig>(null);
  const pointer = useGaze(root, curious);
  const life = useRef({
    blinkAt: 1.5,
    nodAt: 1,
    word: -1,
    line: '',
    seen: true,
    checkAt: 0,
    phase: 0,
    upAt: -1,
    view: 1,
  });

  useLayoutEffect(() => {
    rig.current ??= new Rig(enter === undefined ? pose : { ...pose, rise: BELOW });
    if (still) rig.current.jump(pose);
    life.current.view = view?.current ?? 1;
    draw(parts.current, rig.current.at, 0, 1, life.current.view);
    // The first drawing, and every pose for people who prefer less motion.
    // Otherwise the frame loop below takes it from here.
    // `enter` only matters the first time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parts, pose, still, view, draw]);

  useAnimationFrame((time, delta) => {
    const puppet = rig.current;
    const state = life.current;
    if (still || !puppet) return;
    const now = time / 1000;
    if (now > state.checkAt) {
      state.checkAt = now + 0.4;
      state.seen = root.current?.checkVisibility?.() ?? true;
      if (!state.phase) state.phase = Math.random() * 6;
    }
    if (!state.seen) return;

    const target = { ...pose };
    if (state.upAt < 0) state.upAt = now + (enter ?? 0);
    if (now < state.upAt) target.rise = BELOW;
    lookAt(watch?.current ?? pointer(), target);
    if (swing) swingArm(swing.current, target);
    if (voice === true) mumble(target, now);
    else if (voice) speak(voice, puppet, target, state);
    else if (listening) nodAlong(puppet, state, now);

    const facing = view?.current ?? 1;
    turnTo(facing, puppet, state, now);

    puppet.step(target, delta / 1000);

    draw(parts.current, puppet.at, Math.sin(now * 1.75 + state.phase), blink(state, now), facing);
  });
}
