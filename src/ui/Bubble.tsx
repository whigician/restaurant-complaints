import type { Line } from '../content/types.ts';
import { useSpeech } from '../lib/Speech.tsx';
import css from './Bubble.module.css';
import { SpeakButton } from './SpeakButton.tsx';
import { Words } from './Words.tsx';

interface BubbleProps {
  /** White for the person with the problem, yellow for the person who helps. */
  look: 'ask' | 'help';
  tail: 'left' | 'right';
  who: string;
  line: Line;
  /** It was a paper card a moment ago: let it take on its color and grow its tail. */
  turned?: boolean;
}

export function Bubble({ look, tail, who, line, turned }: BubbleProps) {
  const { voice } = useSpeech();
  return (
    <div className={`${css.bubble} ${css[look]} ${css[tail]}`} data-turned={turned || undefined}>
      <div className={css.words}>
        <p className={css.who}>{who}</p>
        <p className={css.text}>
          <Words line={line} voice={voice} />
        </p>
      </div>
      <SpeakButton line={line} />
      <svg className={css.tail} viewBox="0 0 28 30" aria-hidden="true">
        <path d="M28 0C26 14 16 25 0 30c16 1 28-2 28-10z" fill="currentColor" />
      </svg>
    </div>
  );
}
