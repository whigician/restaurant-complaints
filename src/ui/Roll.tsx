import { AnimatePresence, motion } from 'motion/react';
import { snap } from '../motion/springs.ts';
import css from './Roll.module.css';

/** A number that rolls over to its next value, like the counter on a till. */
export function Roll({ children }: { children: string | number }) {
  return (
    <span className={css.roll}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={children}
          initial={{ y: '85%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-85%', opacity: 0 }}
          transition={snap}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
