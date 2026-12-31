import type { SceneState } from '../art/Restaurant.tsx';

type Beat = readonly [seconds: number, change: Partial<SceneState>];

/**
 * The cartoon, as stage directions. Each beat changes only what it names, timed to the words:
 * the hand reaches the plate on "let me take it back", and the red line lands on "your bill".
 */
const FILM: readonly Beat[] = [
  [0, { waiter: 'calm', customer: 'worried', plate: 'table', hot: false, away: false, shot: 'wide' }],
  [0.8, { customer: 'calling' }],
  [2.4, { shot: 'customer' }],
  [4, { waiter: 'offering', customer: 'worried', shot: 'waiter' }],
  [5.9, { waiter: 'writing', customer: 'explaining', shot: 'customer' }],
  [6.5, { customer: 'pointing', shot: 'plate' }],
  [8.5, { waiter: 'worried', customer: 'explaining', shot: 'customer' }],
  [10.9, { waiter: 'sorry', customer: 'worried', shot: 'waiter' }],
  [13, { waiter: 'worried' }],
  [14.2, { waiter: 'reaching', shot: 'wide' }],
  [14.85, { waiter: 'carrying', plate: 'waiter' }],
  [16.1, { customer: 'grateful' }],
  [17, { customer: 'calm', shot: 'waiter' }],
  [18.9, { waiter: 'wondering' }],
  [20.3, { waiter: 'carrying', customer: 'happy', shot: 'customer' }],
  [21.8, { customer: 'explaining' }],
  [23.8, { customer: 'calm', shot: 'waiter' }],
  [26, { shot: 'wide' }],
  [26.4, { waiter: 'turning' }],
  [26.5, { away: true }],
  [26.75, { waiter: 'leaving' }],
  [27.7, { customer: 'grateful', shot: 'customer' }],
  [28.3, { waiter: 'calm', plate: 'kitchen', away: false, shot: 'wide' }],
  [29.2, { waiter: 'offering', customer: 'calm' }],
  [30.6, { shot: 'waiter' }],
  [32, { waiter: 'happy' }],
  [33.9, { waiter: 'writing', customer: 'happy', shot: 'customer' }],
  [36.6, { waiter: 'bowing', customer: 'calm', shot: 'wide' }],
  [37.35, { waiter: 'hurrying', away: true }],
  [38.7, { waiter: 'carrying', plate: 'waiter', hot: true, away: false }],
  [39.9, { waiter: 'reaching' }],
  [40.5, { waiter: 'offering', plate: 'table', shot: 'plate' }],
  [41.1, { drink: true }],
  [41.6, { customer: 'tasting', shot: 'customer' }],
  [42.8, { customer: 'happy' }],
  [44.9, { waiter: 'happy', shot: 'waiter' }],
  [46.1, { waiter: 'offering', shot: 'plate' }],
  [46.5, { bill: true }],
  [48, { waiter: 'calm', customer: 'grateful', shot: 'customer' }],
  [49.9, { waiter: 'bowing', customer: 'happy', shot: 'wide' }],
];

const START: SceneState = { waiter: 'calm', customer: 'worried', plate: 'table', drink: false, bill: false };

/** The scene at a moment in the clip. Works from any point, so the timeline can be dragged both ways. */
export const sceneAt = (time: number): SceneState =>
  Object.assign({}, START, ...FILM.filter(([seconds]) => seconds <= time).map(([, change]) => change)) as SceneState;
