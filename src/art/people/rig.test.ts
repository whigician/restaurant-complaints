import { describe, expect, it } from 'vitest';
import { armPath, REST, Rig } from './rig.ts';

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

  it('bends its arm without a jump, wherever the hand goes', () => {
    const shoulder = { x: 50, y: -90 };
    const elbows = Array.from({ length: 200 }, (_, step) => {
      // Once around the shoulder, close to it, where the bones have the most freedom.
      const angle = (step / 200) * 2 * Math.PI;
      const hand = { x: shoulder.x + Math.cos(angle) * 20, y: shoulder.y + Math.sin(angle) * 20 };
      const [, x, y] = /C(\S+) (\S+)/.exec(armPath(shoulder, hand, 1))!.map(Number);
      return { x: x!, y: y! };
    });
    const steps = elbows.map(({ x, y }, index) => {
      const before = elbows.at(index - 1)!;
      return Math.hypot(x - before.x, y - before.y);
    });
    expect(Math.max(...steps)).toBeLessThan(6);
  });
});
