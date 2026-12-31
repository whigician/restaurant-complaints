import { useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { CustomerStance, WaiterStance } from '../people/poses.ts';

/** One moment at the table. */
export interface Moment {
  waiter: WaiterStance;
  customer: CustomerStance;
  chef: CustomerStance;
  /** Still in the kitchen, on the waiter's fingertips, on the table under its cover, or there to see. */
  dish: 'kitchen' | 'carried' | 'covered' | 'cold' | 'hot';
  /** Everybody has stopped acting, and has time to look around. */
  over: boolean;
}

/** How things are at the start, then what changes and after how many seconds. */
type Story = readonly [
  first: readonly [seconds: 0, Moment],
  ...rest: (readonly [seconds: number, change: Partial<Moment>])[],
];

/** Seconds the waiter needs from the door to the table. */
export const WALK = 1.9;

/** When he begins to turn around to the table, and how long that takes. */
export const TURN = { from: WALK - 0.2, takes: 0.5 } as const;

/** When the dish hits the table on the first slide. */
export const SERVED = WALK + 0.55;

/** How the lesson begins. He serves with style, and it would have been perfect had the pasta been hot. */
export const COLD_DISH: Story = [
  [0, { waiter: 'serving', customer: 'hungry', chef: 'calm', dish: 'carried', over: false }],
  [TURN.from - 0.4, { waiter: 'glancing' }],
  [TURN.from - 0.05, { waiter: 'turning' }],
  [WALK + 0.2, { waiter: 'placing' }],
  [SERVED, { dish: 'covered', customer: 'eager' }],
  [WALK + 0.95, { waiter: 'lifting' }],
  [WALK + 1.35, { waiter: 'revealing', dish: 'cold' }],
  [WALK + 1.75, { customer: 'startled', chef: 'worried' }],
  [WALK + 2.05, { waiter: 'startled' }],
  [WALK + 2.75, { customer: 'calling', over: true }],
  [WALK + 3.7, { waiter: 'listening' }],
  [WALK + 5.2, { customer: 'worried' }],
];

/** When the cover comes off at the end of the lesson. */
export const LIFT = 1.15;

/** How it ends, when all the work is done. */
export const HOT_DISH: Story = [
  [0, { waiter: 'lifting', customer: 'eager', chef: 'calm', dish: 'covered', over: false }],
  [LIFT, { waiter: 'revealing', dish: 'hot' }],
  [LIFT + 0.4, { customer: 'happy', chef: 'happy' }],
  [LIFT + 1.7, { waiter: 'proud', over: true }],
];

/** Until then the kitchen needs a little longer. */
export const NO_DISH: Story = [[0, { waiter: 'calm', customer: 'hungry', chef: 'calm', dish: 'kitchen', over: true }]];

/** Every beat only says what changes, so a moment is all the beats so far, one over the other. */
const after = ([[, first], ...rest]: Story, beats: number): Moment =>
  rest.slice(0, beats - 1).reduce<Moment>((moment, [, change]) => ({ ...moment, ...change }), first);

/** Plays a story once, from `delay` seconds after it is on the screen. */
export function useStory(story: Story, delay = 0): Moment {
  const still = useReducedMotion();
  const [beats, setBeats] = useState(1);
  useEffect(() => {
    if (still) return;
    const timers = story.map(([seconds], index) => setTimeout(() => setBeats(index + 1), (delay + seconds) * 1000));
    return () => timers.forEach(clearTimeout);
  }, [story, delay, still]);
  return after(story, still ? story.length : beats);
}
