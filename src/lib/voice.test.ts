import { describe, expect, it } from 'vitest';
import { lesson } from '../content/lesson.ts';
import { spokenLines } from '../content/lines.ts';
import { dialogueTimingOf, mouthAt, timingOf, wordAt, type Voice } from './voice.ts';

describe('the timing of the recordings', () => {
  it('has a start and an end for every word of every line, in order', () => {
    const timings = [
      ...spokenLines(lesson).map((line) => [line, timingOf(line.id)] as const),
      ...lesson.video.lines.map((line) => [line, dialogueTimingOf(line.id)] as const),
    ];
    for (const [{ id, text }, timing] of timings) {
      expect(timing?.words, id).toHaveLength(text.split(' ').length * 2);
      expect(
        [...timing!.words].sort((a, b) => a - b),
        id,
      ).toEqual(timing!.words);
    }
  });

  it('knows which word is being said, and what the mouth does', () => {
    const at = (seconds: number): Voice => ({
      id: 'test',
      timing: { words: [0.1, 0.3, 0.4, 0.9], mouth: 'XAD' },
      now: () => seconds,
    });
    expect([0, 0.1, 0.35, 0.5, 5].map((time) => wordAt(at(time)))).toEqual([-1, 0, 0, 1, 1]);
    expect([0, 0.05, 0.09, 1].map((time) => mouthAt(at(time)))).toEqual(['X', 'A', 'D', 'X']);
  });
});
