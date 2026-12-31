import { CUSTOMER, WAITER, type Stance } from '../people/poses.ts';
import type { Pose } from '../people/rig.ts';

/** A doorway is narrow: the same gestures as in the restaurant, with the hands higher and closer to the body. */
const atDoor = (stance: Stance, hands: Partial<Pose>): Stance => ({ ...stance, pose: { ...stance.pose, ...hands } });

const waving = atDoor(CUSTOMER.calling, { nearX: 62, nearY: -86, nearTurn: 10 });
const smiling = atDoor(CUSTOMER.happy, { nearX: 58, nearY: -98, nearTurn: 6 });
const worried = atDoor(CUSTOMER.worried, { nearX: 57, nearY: -78, nearTurn: 8 });
const asking = atDoor(CUSTOMER.asking, { nearX: 56, nearY: -92, nearTurn: 4 });
const explaining = atDoor(CUSTOMER.explaining, {
  nearX: 60,
  nearY: -70,
  nearTurn: 12,
  farX: -58,
  farY: -66,
  farTurn: -12,
});

/** What the two of them do in each part of the talk: [Wilson speaking, Simge answering]. */
export const TALK: Record<string, readonly [wilson: Stance, simge: Stance]> = {
  hello: [waving, smiling],
  topic: [explaining, worried],
  when: [worried, WAITER.sorry],
  morning: [asking, explaining],
  timer: [asking, CUSTOMER.grateful],
  goodbye: [CUSTOMER.grateful, smiling],
};
