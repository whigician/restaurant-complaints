import { describe, expect, it } from 'vitest';
import { reduce, restore, slideProgress } from './Progress.tsx';

describe('progress', () => {
  it('counts an answer once, however often it is given', () => {
    const once = reduce({}, { type: 'solve', activity: 'quiz', item: 'q1' });
    expect(reduce(once, { type: 'solve', activity: 'quiz', item: 'q1' })).toBe(once);
  });

  it('keeps shown answers apart from correct ones', () => {
    const state = reduce({}, { type: 'solve', activity: 'quiz', item: 'q1', shown: true });
    expect(state['quiz']).toMatchObject({ solved: ['q1'], shown: ['q1'] });
  });

  it('restarts one activity and leaves the others alone', () => {
    let state = reduce({}, { type: 'miss', activity: 'quiz' });
    state = reduce(state, { type: 'solve', activity: 'watch', item: 'end' });
    state = reduce(state, { type: 'restart', activity: 'quiz' });
    expect(state['quiz']!.mistakes).toBe(0);
    expect(state['watch']!.solved).toEqual(['end']);
  });

  it('adds up the activities on a slide', () => {
    const state = reduce({}, { type: 'solve', activity: 'a', item: '1' });
    const parts = [
      { id: 'a', total: 1 },
      { id: 'b', total: 2 },
    ];
    expect(slideProgress(state, parts)).toEqual({ solved: 1, total: 3, done: false });
    expect(slideProgress(state, [])).toEqual({ solved: 0, total: 0, done: false });
  });
});

describe('saved work', () => {
  it('comes back as it was', () => {
    const state = reduce({}, { type: 'solve', activity: 'quiz', item: 'q1', shown: true });
    expect(restore(JSON.parse(JSON.stringify(state)))).toEqual(state);
  });

  it.each([null, 'text', 7, [], { quiz: null }, { quiz: [] }])('starts empty when %j was saved', (saved) => {
    expect(restore(saved)).toEqual({});
  });

  it('keeps what can be read', () => {
    expect(restore({ quiz: { solved: ['q1', 2], mistakes: 'many' } })).toEqual({
      quiz: { solved: ['q1'], shown: [], mistakes: 0, seconds: 0 },
    });
  });
});
