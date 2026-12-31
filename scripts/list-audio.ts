/**
 * Prints every spoken line in the lesson as JSON, for scripts/synthesize.py.
 * Node 22.18+ runs this file as it is:  node scripts/list-audio.ts > audio-lines.json
 */
import { lesson } from '../src/content/lesson.ts';
import { spokenLines } from '../src/content/lines.ts';

const clips = spokenLines(lesson);

const { audio, start, end, lines } = lesson.video;

process.stdout.write(
  JSON.stringify(
    {
      clips: clips.map(({ id, voice, text, say }) => ({ id, voice, text: say ?? text, shown: text })),
      track: { id: audio, duration: end - start, lines: lines.map(({ id, at }) => ({ id, at })) },
    },
    null,
    2,
  ),
);
