import { describe, expect, it } from 'vitest';
import { lesson } from '../../content/lesson.ts';
import { choicesFor } from './choices.ts';

const NOTHING = new Set<string>();

describe('matching choices', () => {
  const { pairs } = lesson.matchSets[1]!;

  it('always offers the right reply, and never more than asked for', () => {
    for (const pair of pairs) {
      const choices = choicesFor(pair, pairs, NOTHING, 3, 'test');
      expect(choices).toHaveLength(3);
      expect(choices).toContain(pair);
    }
  });

  it('offers every reply that is left when there is no limit', () => {
    const [first] = lesson.matchSets[0]!.pairs;
    expect(choicesFor(first!, lesson.matchSets[0]!.pairs, NOTHING, Infinity, 'test')).toHaveLength(5);
  });

  describe.each(lesson.matchSets)('$tab, from the first line to the last', ({ pairs }) => {
    it.each(pairs.map((pair, index) => ({ pair, before: pairs.slice(0, index) })))(
      'has at least three different replies for $pair.id, and only one that fits',
      ({ pair, before }) => {
        const solved = new Set(before.map(({ id }) => id));
        const ids = choicesFor(pair, pairs, solved, 3, 'test').map(({ id }) => id);
        expect(new Set(ids).size).toBe(ids.length);
        expect(ids.length).toBeGreaterThanOrEqual(3);
        expect(ids).toContain(pair.id);
        expect(ids.filter((id) => pair.alsoFits?.includes(id))).toEqual([]);
      },
    );
  });
});
