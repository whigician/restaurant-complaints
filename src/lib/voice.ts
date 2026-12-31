import speech from '../content/speech.json';

/**
 * When every word of a clip is said, and what the mouth does meanwhile. The numbers come from
 * the voice model itself (scripts/time-voices.py), so lips and lit words match the sound exactly.
 */
export interface Timing {
  /** Start and end of each word in turn, in seconds from the start of the line. */
  words: readonly number[];
  /** One mouth shape for every 40 ms, lettered A to H and X as animators do. */
  mouth: string;
}

/** Somebody speaking right now. */
export interface Voice {
  /** Changes with every line, so listeners can tell a new one from the last. */
  id: string;
  timing: Timing;
  /** Seconds into the line. */
  now: () => number;
}

export const timingOf = (id: string): Timing | undefined => (speech.clips as Record<string, Timing>)[id];

/** The same lines as they are spoken in the dialogue recording, a little faster in places. */
export const dialogueTimingOf = (id: string): Timing | undefined => (speech.dialogue as Record<string, Timing>)[id];

export function mouthAt({ timing, now }: Voice): string {
  return timing.mouth[Math.floor(now() / speech.step)] ?? 'X';
}

/** Index of the word being said, or of the last one said. -1 before the first. */
export function wordAt({ timing, now }: Voice): number {
  const time = now();
  let index = -1;
  while (timing.words[(index + 1) * 2]! <= time) index++;
  return index;
}
