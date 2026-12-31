import { motion } from 'motion/react';
import { useEntrance } from '../motion/Entrance.tsx';
import { settle } from '../motion/springs.ts';
import css from './Title.module.css';

/** The heading of a slide. Its words are put down one after the other, like cards on a table. */
export function Title({ children }: { children: string }) {
  const at = useEntrance(0.055, 0.15);
  return (
    // The label keeps the heading one phrase for screen readers, however many boxes it is made of.
    <h2 data-slide-title tabIndex={-1} aria-label={children}>
      {children.split(' ').map((word, index) => (
        // Joined by real spaces, so the heading reads and copies as one sentence.
        <span key={`${children}-${index}`}>
          {index > 0 && ' '}
          <motion.span
            className={css.word}
            initial={{ y: '-0.7em', rotate: index % 2 ? 7 : -7, opacity: 0 }}
            animate={{ y: 0, rotate: 0, opacity: 1 }}
            transition={{ ...settle, delay: at(index), opacity: { duration: 0.12, delay: at(index) } }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </h2>
  );
}
