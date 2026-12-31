import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { wordsOf } from '../activities/answers.ts';
import { lesson } from './lesson.ts';
import { spokenLines } from './lines.ts';

const { video } = lesson;
const spoken = spokenLines(lesson);

describe('the lesson content', () => {
  it('has everything from the source deck', () => {
    expect(lesson.slides).toHaveLength(7);
    expect(lesson.matchSets.map((set) => set.pairs.length)).toEqual([5, 6]);
    expect(video.lines).toHaveLength(17);
    expect(video.questions).toHaveLength(7);
    expect(lesson.vocabulary).toHaveLength(10);
    expect(lesson.phraseGroups.map((group) => group.phrases.length)).toEqual([5, 5, 5]);
    expect(lesson.orderSets.map((set) => set.sentences.length)).toEqual([7, 9]);
  });

  it('gives every spoken line its own id and its own recording', () => {
    const ids = spoken.map((line) => line.id);
    expect(new Set(ids).size).toBe(ids.length);
    const missing = [...ids, video.audio].filter((id) => !existsSync(`public/audio/${id}.mp3`));
    expect(missing).toEqual([]);
  });

  it('keeps the script in order and inside the clip', () => {
    const times = video.lines.map((line) => line.at);
    expect(times).toEqual([...times].sort((a, b) => a - b));
    expect(times.at(-1)!).toBeLessThan(video.end - video.start);
  });

  it('never stops the video in the middle of a line', () => {
    const breaks = [...video.lines.map((line) => line.at), video.end - video.start];
    for (const question of video.questions) expect(breaks).toContain(question.at);
  });

  it('asks each question after its answer has been spoken', () => {
    for (const question of video.questions) {
      expect(question.replayFrom).toBeLessThan(question.at);
      if (question.kind === 'choice') expect(question.options[question.answer]).toBeDefined();
    }
  });

  it('uses each word once per sentence, so there is only one right order', () => {
    for (const sentence of lesson.orderSets.flatMap((set) => set.sentences)) {
      const words = wordsOf(sentence.text);
      expect(new Set(words).size, sentence.text).toBe(words.length);
    }
  });
});
