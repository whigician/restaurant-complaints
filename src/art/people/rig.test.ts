import { describe, expect, it } from 'vitest';
import { tube } from './limb.ts';
import { WAITER_LOOK } from './looks/waiter.tsx';
import { between } from './morph.ts';
import { WAITER } from './poses.ts';
import { armCurve, REST, Rig } from './rig.ts';

describe('a puppet', () => {
  it('goes past its new pose a little, and comes to rest in it', () => {
    const rig = new Rig(REST);
    const target = { ...REST, nearX: REST.nearX + 40 };
    let farthest = 0;
    for (let frame = 0; frame < 240; frame++) {
      rig.step(target, 1 / 60);
      farthest = Math.max(farthest, rig.at.nearX);
    }
    expect(farthest).toBeGreaterThan(target.nearX);
    expect(rig.at.nearX).toBeCloseTo(target.nearX, 1);
  });

  it('turns around without a jump: every hand stays where it is on the screen', () => {
    const rig = new Rig(WAITER.serving.pose);
    for (let frame = 0; frame < 5; frame++) rig.step(WAITER.turning.pose, 1 / 60);
    const before = { ...rig.at };
    rig.mirror();
    // Seen from the other side, left is right: the far hand is the near one, on the mirrored spot.
    expect(rig.at.nearX).toBeCloseTo(-before.farX);
    expect(rig.at.nearY).toBeCloseTo(before.farY);
    expect(rig.at.farX).toBeCloseTo(-before.nearX);
    expect(rig.at.lean).toBeCloseTo(-before.lean);
    rig.mirror();
    expect(rig.at).toEqual(before);
  });

  it('has a front view that fits its side view, point by point', () => {
    const commands = (path: string) => path.replace(/[^a-z]/gi, '');
    const numbers = (path: string) => path.match(/-?(?:\d+\.?\d*|\.\d+)/g)!.map(Number);
    for (const [side, front] of Object.values(WAITER_LOOK.front!.shapes)) {
      expect(commands(front)).toBe(commands(side));
      expect(numbers(front)).toHaveLength(numbers(side).length);
      expect(numbers(between(side, front, 1))).toEqual(numbers(front));
      expect(numbers(between(side, front, 0))).toEqual(numbers(side));
    }
  });

  it('bends its arm without a jump, wherever the hand goes', () => {
    const shoulder = { x: 50, y: -90 };
    const elbows = Array.from({ length: 200 }, (_, step) => {
      // Once around the shoulder, close to it, where the bones have the most freedom.
      const angle = (step / 200) * 2 * Math.PI;
      const hand = { x: shoulder.x + Math.cos(angle) * 20, y: shoulder.y + Math.sin(angle) * 20 };
      return armCurve(shoulder, hand, 1)[1];
    });
    const steps = elbows.map(({ x, y }, index) => {
      const before = elbows.at(index - 1)!;
      return Math.hypot(x - before.x, y - before.y);
    });
    expect(Math.max(...steps)).toBeLessThan(6);
  });

  it('never ties a sleeve into a knot, not even with the hand on the shoulder', () => {
    const shoulder = { x: 48, y: -80 };
    const curve = armCurve(shoulder, { x: 50, y: -84 }, 1);
    const numbers = tube(
      curve,
      0,
      1,
      () => 18,
      () => 18,
      true,
    ).match(/-?\d+\.\d/g)!;
    // An arm is 124 long, so nothing can be further away than that and its own thickness.
    for (const value of numbers.map(Number)) expect(Math.abs(value)).toBeLessThan(220);
  });
});
