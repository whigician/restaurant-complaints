import { describe, expect, it } from 'vitest';
import { sceneAt } from './videoScene.ts';

describe('the cartoon', () => {
  it('tells the story of the plate, from any point in the conversation', () => {
    expect(sceneAt(0)).toMatchObject({ plate: 'table', hot: false });
    expect(sceneAt(20)).toMatchObject({ plate: 'waiter', hot: false });
    expect(sceneAt(30)).toMatchObject({ plate: 'kitchen', away: false });
    expect(sceneAt(45)).toMatchObject({ plate: 'table', hot: true, drink: true, bill: false });
    expect(sceneAt(55)).toMatchObject({ plate: 'table', hot: true, bill: true });
    // Going back undoes everything that came later.
    expect(sceneAt(5)).toMatchObject({ plate: 'table', hot: false, drink: false, bill: false });
  });
});
