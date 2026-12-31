import { ArrowRight, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, type CSSProperties } from 'react';
import { DiningRoom } from '../art/dining/DiningRoom.tsx';
import { HOT_DISH, LIFT, NO_DISH, useStory } from '../art/dining/story.ts';
import { lesson } from '../content/lesson.ts';
import { slideProgress, useProgress } from '../lib/Progress.tsx';
import { fanfare } from '../lib/sounds.ts';
import { settle } from '../motion/springs.ts';
import type { EndingProps } from '../reader/types.ts';
import { Burst } from '../ui/Burst.tsx';
import { Button } from '../ui/Button.tsx';
import { Tick } from '../ui/Marks.tsx';
import css from './Finish.module.css';
import { ACTIVITIES } from './registry.tsx';

/** Seconds until the words appear, once the cover is off the dish, and how long the bill prints. */
const REVEAL = LIFT + 0.35;
const PRINTING = 1.1;

const enter = (delay: number) => ({
  initial: { y: 34, scale: 0.92, opacity: 0 },
  animate: { y: 0, scale: 1, opacity: 1 },
  transition: { ...settle, delay, opacity: { duration: 0.14, delay } },
});

/** The end of the meal: the room of the first slide, a hot dish, and a bill with the mistakes taken off. */
export function Finish({ open, onClose, onGo }: EndingProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { attempts, dispatch } = useProgress();

  const rows = lesson.slides
    .map((slide, index) => ({ slide, index, ...slideProgress(attempts, ACTIVITIES[slide.id]) }))
    .filter((row) => row.total > 0);
  const ready = rows.every((row) => row.done);
  const mistakes = Object.values(attempts).reduce((sum, attempt) => sum + attempt.mistakes, 0);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      fanfare();
    }
    if (!open && element.open) element.close();
  }, [open]);

  const leave = (slide: number) => {
    onClose();
    onGo(slide);
  };

  return (
    <dialog
      ref={dialog}
      className={css.finish}
      data-tone={ready ? 'butter' : 'ice'}
      aria-labelledby="finish-title"
      onClose={onClose}
    >
      {open && (
        <div className={css.layout}>
          <button type="button" className={css.close} aria-label="Back to the lesson" onClick={onClose}>
            <X aria-hidden="true" />
          </button>

          <div className={css.room}>
            <Ending hot={ready} />
            {ready && (
              <span className={css.dish}>
                <Burst delay={LIFT + 0.1} />
              </span>
            )}
          </div>

          <div className={css.words}>
            <motion.h2 id="finish-title" {...enter(REVEAL)}>
              {ready ? 'It’s hot and tastes good now' : 'Your plate is almost ready'}
            </motion.h2>
            <motion.p {...enter(REVEAL + 0.1)}>
              {ready
                ? 'You can explain a problem, answer an apology, and ask for a better solution. Politely.'
                : 'Finish the other activities to warm it up. Your work so far is saved.'}
            </motion.p>

            {/* The bill rolls out of the printer line by line. */}
            <motion.div
              className={css.roll}
              initial={{ clipPath: 'inset(0% -10% 100% -10%)', y: -26 }}
              animate={{ clipPath: 'inset(0% -10% -12% -10%)', y: 0 }}
              transition={{
                duration: PRINTING,
                delay: REVEAL + 0.3,
                ease: 'linear',
                y: { ...settle, delay: REVEAL + 0.3 },
              }}
            >
              <div className={`torn ${css.bill}`}>
                <ol>
                  {rows.map(({ slide, index, done, solved, total }, row) => (
                    <li key={slide.id} style={{ '--row': row } as CSSProperties}>
                      <button type="button" onClick={() => leave(index)}>
                        <span>{slide.title}</span>
                        {done ? (
                          <span role="img" aria-label="Finished">
                            <Tick />
                          </span>
                        ) : (
                          <b>{total === 1 ? 'To do' : `${solved} of ${total}`}</b>
                        )}
                      </button>
                    </li>
                  ))}
                </ol>
                {mistakes > 0 && (
                  <p className={css.mistakes}>
                    <span>Mistakes</span>
                    <b>{mistakes}</b>
                  </p>
                )}
                <p className={css.total}>
                  <span>{mistakes > 0 ? 'Removed from your bill' : 'Nothing to pay'}</span>
                </p>
              </div>
            </motion.div>

            <motion.div className={css.actions} {...enter(REVEAL + 0.5 + PRINTING)}>
              <a
                className={css.trial}
                href="https://bostonenglishcenter.com/bookTrial"
                target="_blank"
                rel="noreferrer"
              >
                Book a free trial class
                <ArrowRight aria-hidden="true" />
              </a>
              <Button
                look="quiet"
                onClick={() => {
                  dispatch({ type: 'restart-all' });
                  leave(0);
                }}
              >
                Start the lesson again
              </Button>
            </motion.div>
          </div>
        </div>
      )}
    </dialog>
  );
}

function Ending({ hot }: { hot: boolean }) {
  const moment = useStory(hot ? HOT_DISH : NO_DISH);
  const title = hot
    ? 'The pasta is hot now. The customer, the waiter and the chef smile.'
    : 'The customer holds her knife and fork, and the waiter is ready to write.';
  return <DiningRoom title={title} moment={moment} />;
}
