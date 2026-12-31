import { describe, expect, it } from 'vitest';
import { clothFront, clothWidth, seamAt, turnedAt, type Pull } from './clothShape.ts';

const pulls: Pull[] = [1130, 820, 390].flatMap((width) =>
  [true, false].map((forward) => ({ forward, width, height: 800, y: 400 })),
);

describe('the cloth between two slides', () => {
  it.each(pulls)('starts outside a slide $width wide and leaves it completely', (pull) => {
    expect(clothFront(pull, 0)).toBeGreaterThan(pull.width);
    expect(clothFront(pull, 1) + clothWidth(pull.width)).toBeLessThan(0);
    expect(seamAt(pull, 1)).toBe(0);
  });

  it.each(pulls)('knows when it has passed a place (width $width, forward $forward)', (pull) => {
    for (const x of [0.15, 0.5, 0.85]) {
      const fromItsSide = (pull.forward ? x : 1 - x) * pull.width;
      expect(seamAt(pull, turnedAt(pull, x))).toBeCloseTo(fromItsSide, 5);
    }
  });
});
