import { describe, expect, it } from 'vitest';
import { Spring } from './spring.ts';

describe('a spring', () => {
  it.each([60, 30, 12])('arrives and never runs wild at %i frames per second', (frames) => {
    // As stiff as the lips, the stiffest there is.
    const lips = new Spring(0, 1500, 62);
    const path = Array.from({ length: frames }, () => lips.step(1, 1 / frames));
    expect(Math.max(...path)).toBeLessThan(1.3);
    expect(Math.min(...path)).toBeGreaterThanOrEqual(0);
    expect(path.at(-1)).toBeCloseTo(1, 2);
  });
});
