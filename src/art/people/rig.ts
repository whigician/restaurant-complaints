import { Spring } from '../../motion/spring.ts';
import type { Curve, Point } from './limb.ts';

/**
 * The people in this lesson are puppets. A pose is a set of numbers, one for every joint;
 * springs carry each number to its next value, so a move starts, overshoots a little and
 * settles, and the hands arrive after the body does. Nothing here knows about drawing.
 *
 * "Near" is the side that faces the other person, and positive x points that way.
 */
export interface Pose {
  /** Body: leaning towards the other person in degrees, and height. */
  lean: number;
  rise: number;
  /** Head: turned towards the other person (1) or away (-1), tilted in degrees, lowered. */
  turn: number;
  tilt: number;
  nod: number;
  /** Brows up (1) or down (-1), and worried (1) or angry (-1). */
  brows: number;
  worry: number;
  /** A frown (-1) to a smile (1), and how much of it shows teeth. */
  smile: number;
  grin: number;
  /** Eyes shut (0) to open (1), and where they look. */
  eyes: number;
  lookX: number;
  lookY: number;
  /** Hands, from the middle of the body, with their turn in degrees. */
  nearX: number;
  nearY: number;
  nearTurn: number;
  farX: number;
  farY: number;
  farTurn: number;
  /** What they carry is on the near hand (0), or between both hands (1). */
  both: number;
  /** Whether it stands on the fingertips (0) or lies on the palm (1). */
  palm: number;
  /** Mouth, driven by the voice: how far open and how wide. */
  open: number;
  wide: number;
  /** Hair and earrings. They follow the head, late. */
  sway: number;
}

type Joint = keyof Pose;

export const REST: Pose = {
  lean: 0,
  rise: 0,
  turn: 0.45,
  tilt: 0,
  nod: 0,
  brows: 0,
  worry: 0,
  smile: 0.5,
  grin: 0,
  eyes: 1,
  lookX: 0.4,
  lookY: 0,
  nearX: 60,
  nearY: -4,
  nearTurn: 0,
  farX: -60,
  farY: -4,
  farTurn: 0,
  both: 0,
  palm: 1,
  open: 0,
  wide: 17,
  sway: 0,
};

/** Stiffness and damping. Heavy parts are slow and firm, hands are loose, the face is quick. */
const BODY = [90, 13] as const;
const HEAD = [150, 15] as const;
const HAND = [120, 12.5] as const;
const FACE = [260, 24] as const;
const MOUTH = [1500, 62] as const;

const FEEL: Record<Joint, readonly [stiffness: number, damping: number]> = {
  lean: BODY,
  rise: BODY,
  turn: HEAD,
  tilt: HEAD,
  nod: HEAD,
  brows: FACE,
  worry: FACE,
  smile: FACE,
  grin: FACE,
  eyes: FACE,
  lookX: FACE,
  lookY: FACE,
  nearX: HAND,
  nearY: HAND,
  nearTurn: HAND,
  farX: HAND,
  farY: HAND,
  farTurn: HAND,
  both: HAND,
  palm: HAND,
  open: MOUTH,
  wide: MOUTH,
  sway: [70, 5],
};

/** How far the head hangs from upright. */
export const headAngle = ({ tilt, lean }: Pose) => tilt + lean * 0.65;

const JOINTS = Object.keys(FEEL) as Joint[];

export class Rig {
  readonly at: Pose;
  private readonly springs: Record<Joint, Spring>;

  constructor(pose: Pose) {
    this.at = { ...pose };
    this.springs = Object.fromEntries(
      JOINTS.map((joint) => [joint, new Spring(pose[joint], ...FEEL[joint])]),
    ) as Record<Joint, Spring>;
  }

  /** Move every joint towards its target for a moment. */
  step(target: Pose, seconds: number): void {
    for (const joint of JOINTS) {
      const goal = joint === 'sway' ? headAngle(this.at) : target[joint];
      this.at[joint] = this.springs[joint].step(goal, seconds);
    }
  }

  /** A push, for beats in speech and other small surprises. */
  kick(joint: Joint, speed: number): void {
    this.springs[joint].speed += speed;
  }

  /**
   * He has turned past the front: his near side is now the far one. Every joint goes on from the same
   * place on the screen, at the same speed, so nobody sees the change.
   */
  mirror(): void {
    const { lean, tilt, sway, turn, lookX, nearX, nearY, nearTurn, farX, farY, farTurn } = this.springs;
    for (const spring of [lean, tilt, sway, lookX, nearX, nearTurn, farX, farTurn]) spring.mirror();
    turn.mirror(REST.turn);
    Object.assign(this.springs, {
      nearX: farX,
      nearY: farY,
      nearTurn: farTurn,
      farX: nearX,
      farY: nearY,
      farTurn: nearTurn,
    });
    for (const joint of JOINTS) this.at[joint] = this.springs[joint].value;
  }

  /** Skip the journey. Used when somebody prefers less motion. */
  jump(target: Pose): void {
    for (const joint of JOINTS) {
      this.at[joint] = this.springs[joint].jump(joint === 'sway' ? headAngle(target) : target[joint]);
    }
  }
}

/** Preston Blair's mouth shapes as numbers: how far open (0 to 1) and how wide. */
const MOUTHS: Record<string, readonly [open: number, wide: number]> = {
  X: [0, 17],
  A: [0, 14.5],
  B: [0.2, 17.5],
  C: [0.55, 17.5],
  D: [0.95, 17],
  E: [0.62, 13],
  F: [0.4, 8.5],
  G: [0.12, 14],
  H: [0.5, 16],
};

export const mouthShape = (letter: string) => MOUTHS[letter] ?? MOUTHS['X']!;

/** From shoulder to fingertips. */
const ARM = 124;

/**
 * An arm as one soft curve. The nearer the hand, the further the elbow has to go: down when the
 * hand is out to the side, and outwards when it is in front of the body. There is no angle at
 * which it jumps, so a hand may cross from anywhere to anywhere.
 */
export function armCurve(shoulder: Point, hand: Point, side: 1 | -1): Curve {
  const reach = Math.min(Math.hypot(hand.x - shoulder.x, hand.y - shoulder.y), ARM);
  const slack = Math.sqrt(ARM ** 2 - reach ** 2) / 2;
  const outside = Math.min(Math.max((side * (hand.x - shoulder.x) + 42) / 60, 0), 1);
  const angle = 0.5 + outside * 0.9;
  const elbow = {
    x: (shoulder.x + hand.x) / 2 + side * Math.cos(angle) * slack,
    y: (shoulder.y + hand.y) / 2 + Math.sin(angle) * slack,
  };
  const bend = (key: 'x' | 'y') => (8 * elbow[key] - shoulder[key] - hand[key]) / 6;
  const soft = (from: Point): Point => ({ x: bend('x') * 0.86 + from.x * 0.14, y: bend('y') * 0.86 + from.y * 0.14 });
  return [shoulder, soft(shoulder), soft(hand), hand];
}

/** The outline of a mouth around (0, 0), and the lowest point of each lip for teeth and tongue. */
export function mouthPath({ open, wide, smile, grin }: Pick<Pose, 'open' | 'wide' | 'smile' | 'grin'>) {
  const gape = Math.max(open, 0) + Math.max(grin, 0) * 0.42;
  const half = Math.max((wide + Math.max(smile, 0) * 3.5 + Math.max(grin, 0) * 3) / 2, 2);
  const corner = -smile * 2.8;
  const upper = smile * 3 - gape * 3;
  const lower = smile * 3 + gape * 13.5;
  // Height of the control points that makes a lip pass through the given middle.
  const control = (middle: number) => ((middle - corner * 0.25) / 0.75).toFixed(1);
  const [x, c, y] = [half.toFixed(1), (half * 0.55).toFixed(1), corner.toFixed(1)];
  return {
    d: `M-${x} ${y}C-${c} ${control(upper)} ${c} ${control(upper)} ${x} ${y}C${c} ${control(lower)} -${c} ${control(lower)} -${x} ${y}Z`,
    upper,
    lower,
    half,
  };
}
