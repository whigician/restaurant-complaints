import { describe, expect, it } from 'vitest';
import { COLD_DISH, HOT_DISH, LIFT, NO_DISH, SERVED } from './story.ts';

describe('the stories at the table', () => {
  it('run forward in time', () => {
    for (const story of [COLD_DISH, HOT_DISH, NO_DISH]) {
      const times = story.map(([seconds]) => seconds);
      expect(times).toEqual([...times].sort((a, b) => a - b));
    }
  });

  it('put the dish down and lift its cover when the rest of the slide expects it', () => {
    expect(COLD_DISH.find(([, { dish }]) => dish === 'covered')![0]).toBe(SERVED);
    expect(HOT_DISH.find(([, { dish }]) => dish === 'hot')![0]).toBe(LIFT);
  });
});
