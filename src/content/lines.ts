import type { Lesson, Line } from './types.ts';

/** Every line that is spoken in a lesson, for the recordings and for the tests that check them. */
export const spokenLines = ({ opener, matchSets, video, vocabulary, phraseGroups, orderSets }: Lesson): Line[] => [
  opener,
  ...matchSets.flatMap(({ pairs }) => pairs.flatMap(({ prompt, reply }) => [prompt, reply])),
  ...video.lines,
  ...vocabulary,
  ...phraseGroups.flatMap(({ lead, phrases }) => [lead, ...phrases]),
  ...orderSets.flatMap(({ sentences }) => sentences),
];
