import { Eye, Lightbulb } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { ServiceBell } from '../../art/Kitchen.tsx';
import type { Line } from '../../content/types.ts';
import type { Voice } from '../../lib/voice.ts';
import { useEntrance } from '../../motion/Entrance.tsx';
import { settle } from '../../motion/springs.ts';
import { Burst } from '../../ui/Burst.tsx';
import { Button } from '../../ui/Button.tsx';
import { Notice, type NoticeKind } from '../../ui/Notice.tsx';
import { SpeakButton } from '../../ui/SpeakButton.tsx';
import { Words } from '../../ui/Words.tsx';
import css from './WordOrder.module.css';

interface PassProps {
  notice: { kind: NoticeKind; text: string } | null;
  rings: number;
  onCheck: () => void;
  onHint: () => void;
  onShow: () => void;
}

/** While the sentence is open: what to do, the bell that checks it, and help. */
export function Pass({ notice, rings, onCheck, onHint, onShow }: PassProps) {
  const at = useEntrance();
  return (
    <>
      <motion.div
        className={css.side}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ ...settle, delay: at(8) }}
      >
        <Notice kind={notice?.kind ?? null}>{notice?.text}</Notice>
        {!notice && (
          <p className={css.tip}>Drag a word to its place, or press the word and then the place. Then ring the bell.</p>
        )}
      </motion.div>
      <motion.button
        type="button"
        className={css.bell}
        onClick={onCheck}
        initial={{ y: '150%' }}
        animate={{ y: 0 }}
        transition={{ ...settle, delay: at(3) }}
      >
        <ServiceBell rings={rings} />
        <span>Check the order</span>
      </motion.button>
      <motion.div
        className={css.help}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: at(9), duration: 0.25 }}
      >
        <Button look="quiet" icon={<Lightbulb aria-hidden="true" />} onClick={onHint}>
          Hint
        </Button>
        <Button look="quiet" icon={<Eye aria-hidden="true" />} onClick={onShow}>
          Show answer
        </Button>
      </motion.div>
    </>
  );
}

interface ServedProps {
  sentence: Line;
  voice: Voice | null;
  /** Solved just now, not on an earlier visit. */
  fresh: boolean;
  children: ReactNode;
}

/** The finished sentence, and what comes after it. */
export function Served({ sentence, voice, fresh, children }: ServedProps) {
  return (
    <div className={css.served}>
      <motion.div
        className={css.sentence}
        initial={{ scale: 0.5, y: -60, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ ...settle, delay: 0.25 }}
      >
        <p>
          <Words line={sentence} voice={voice} />
        </p>
        <SpeakButton line={sentence} />
        {fresh && <Burst delay={0.3} />}
      </motion.div>
      <motion.div
        className={css.after}
        initial={{ scale: 0.7, y: 24, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ ...settle, delay: 0.5 }}
      >
        {children}
      </motion.div>
    </div>
  );
}
