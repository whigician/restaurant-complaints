import { animate, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import type { TimedLine } from '../../content/types.ts';
import type { Voice } from '../../lib/voice.ts';
import { useEntrance } from '../../motion/Entrance.tsx';
import { settle } from '../../motion/springs.ts';
import { Words } from '../../ui/Words.tsx';
import css from './Script.module.css';

const NAMES: Partial<Record<TimedLine['voice'], string>> = { customer: 'Customer', waiter: 'Waiter' };

interface ScriptProps {
  lines: readonly TimedLine[];
  /** Index of the line being spoken, or -1. */
  current: number;
  /** The same line word by word, when the timing is known. */
  voice: Voice | null;
  onPick: (line: TimedLine) => void;
}

/** The conversation, following along. Choosing a line plays from there. */
export function Script({ lines, current, voice, onPick }: ScriptProps) {
  const list = useRef<HTMLOListElement>(null);
  const still = useReducedMotion();
  const at = useEntrance(0.06, 0.9);

  // Scroll the list itself, never the slide around it.
  useEffect(() => {
    const box = list.current;
    const item = box?.children[current];
    if (!box || !(item instanceof HTMLElement) || box.scrollHeight <= box.clientHeight) return;
    const top = Math.max(0, Math.min(item.offsetTop - box.clientHeight * 0.36, box.scrollHeight - box.clientHeight));
    if (still) {
      box.scrollTop = top;
      return;
    }
    const glide = animate(box.scrollTop, top, {
      type: 'spring',
      stiffness: 90,
      damping: 19,
      onUpdate: (value) => {
        box.scrollTop = value;
      },
    });
    return () => glide.stop();
  }, [current, still]);

  return (
    // The list scrolls, so it can take focus for keyboard scrolling.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    <ol ref={list} className={css.script} tabIndex={0} aria-label="Script of the conversation">
      {lines.map((line, index) => (
        <motion.li
          key={line.id}
          data-voice={line.voice}
          data-again={lines[index - 1]?.voice === line.voice || undefined}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            ...settle,
            delay: at(2 + Math.min(index, 9)),
            opacity: { duration: 0.1, delay: at(2 + Math.min(index, 9)) },
          }}
        >
          <button type="button" aria-current={index === current || undefined} onClick={() => onPick(line)}>
            <span className={css.who}>{NAMES[line.voice]}</span>
            <Words line={line} voice={voice} />
          </button>
        </motion.li>
      ))}
    </ol>
  );
}
