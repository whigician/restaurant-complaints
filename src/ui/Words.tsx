import { useAnimationFrame } from 'motion/react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Line } from '../content/types.ts';
import type { Voice } from '../lib/voice.ts';
import css from './Words.module.css';

/**
 * The text of a line. While it is spoken, a marker runs through the words exactly as they are
 * heard, so learners can read along. The color comes from --marker.
 */
export function Words({ line, voice }: { line: Line; voice: Voice | null }) {
  const [heard, leaving] = useLinger(voice?.id === line.id ? voice : null, 420);
  return heard ? <Marked text={line.text} voice={heard} over={leaving} /> : line.text;
}

function Marked({ text, voice, over }: { text: string; voice: Voice; over: boolean }) {
  const row = useRef<HTMLSpanElement>(null);

  useAnimationFrame(() => {
    if (over) return;
    const now = voice.now();
    Array.from(row.current?.children ?? []).forEach((word, index) => {
      const start = voice.timing.words[index * 2] ?? 0;
      const end = voice.timing.words[index * 2 + 1] ?? start;
      const done = Math.min(Math.max((now - start) / Math.max(end - start, 0.05), 0), 1);
      (word as HTMLElement).style.backgroundSize = `${(done * 100).toFixed(1)}% var(--stroke)`;
    });
  });

  return (
    <span ref={row} className={css.words} data-over={over || undefined}>
      {text.split(' ').map((word, index, all) => {
        const said = index < all.length - 1 ? `${word} ` : word;
        const place = {
          '--from': all.slice(0, index).join(' ').length / text.length,
          '--share': said.length / text.length,
        };
        return (
          // The words of a line never change place.
          <span key={index} style={place as CSSProperties}>
            {said}
          </span>
        );
      })}
    </span>
  );
}

/** Keeps a value a little longer after it is gone, so it can leave gracefully. */
function useLinger<T>(value: T | null, ms: number): readonly [value: T | null, leaving: boolean] {
  const [last, setLast] = useState(value);
  if (value !== null && value !== last) setLast(value);
  useEffect(() => {
    if (value !== null || last === null) return;
    const timer = setTimeout(() => setLast(null), ms);
    return () => clearTimeout(timer);
  }, [value, last, ms]);
  return [value ?? last, value === null];
}
