import { Volume2 } from 'lucide-react';
import type { Line } from '../content/types.ts';
import { useSpeech } from '../lib/Speech.tsx';
import css from './SpeakButton.module.css';

/** Plays one line. The bars move while its clip is running; pressing again stops it. */
export function SpeakButton({ line }: { line: Line }) {
  const { speaking, speak, stop } = useSpeech();
  const playing = speaking === line.id;
  return (
    <button
      type="button"
      className={css.button}
      aria-pressed={playing}
      aria-label={`${playing ? 'Stop' : 'Listen'}: ${line.text}`}
      onClick={() => (playing ? stop() : speak(line))}
    >
      {playing ? <Bars /> : <Volume2 aria-hidden="true" />}
    </button>
  );
}

export function Bars() {
  return (
    <span className={css.bars} aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}
