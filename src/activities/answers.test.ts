import { describe, expect, it } from 'vitest';
import { lesson } from '../content/lesson.ts';
import { scramble, shuffle } from '../lib/shuffle.ts';
import { choicesFor, isAccepted, placesRight, wordsOf } from './answers.ts';

describe('typed answers', () => {
  it.each(['cold', ' Cold ', 'COLD.', 'cold!'])('accepts %j', (typed) => {
    expect(isAccepted(typed, ['cold'])).toBe(true);
  });

  it('accepts a leading article', () => {
    expect(isAccepted('a drink', ['drink'])).toBe(true);
  });

  it.each(['', 'warm', 'col', 'very cold'])('does not accept %j', (typed) => {
    expect(isAccepted(typed, ['cold'])).toBe(false);
  });
});

describe('word order', () => {
  it('marks the places that hold the right word', () => {
    expect(placesRight(['This', 'dish', 'is', 'spicy.'], [0, 2, 1, 3])).toEqual([true, false, false, true]);
  });

  it('treats two identical words as interchangeable', () => {
    expect(placesRight(['very', 'very', 'cold'], [1, 0, 2])).toEqual([true, true, true]);
  });

  it('never hands out a sentence that is already in order', () => {
    for (const { id, text } of lesson.orderSets.flatMap((set) => set.sentences)) {
      const words = wordsOf(text);
      expect(placesRight(words, scramble(words, id)).every(Boolean), text).toBe(false);
    }
  });

  it('scrambles the same way for everyone in the class', () => {
    expect(shuffle([1, 2, 3, 4, 5], 'seed')).toEqual(shuffle([1, 2, 3, 4, 5], 'seed'));
  });
});

describe('matching choices', () => {
  const { pairs } = lesson.matchSets[1]!;

  it('always offers the right reply, and never more than asked for', () => {
    for (const pair of pairs) {
      const choices = choicesFor(pair, pairs, 3, 'test');
      expect(choices).toHaveLength(3);
      expect(choices).toContain(pair);
    }
  });

  it('copes when only the last pair is left', () => {
    expect(choicesFor(pairs[5]!, [pairs[5]!], 3, 'test')).toEqual([pairs[5]]);
  });
});
