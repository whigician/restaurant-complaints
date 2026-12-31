import { ArrowRight, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';
import { DiningRoom } from '../art/dining/DiningRoom.tsx';
import { COLD_DISH, SERVED, useStory } from '../art/dining/story.ts';
import { lesson } from '../content/lesson.ts';
import { useSpeech } from '../lib/Speech.tsx';
import { useEntrance } from '../motion/Entrance.tsx';
import { jolt } from '../motion/jolt.ts';
import { settle } from '../motion/springs.ts';
import type { SlideProps } from '../reader/types.ts';
import { Button } from '../ui/Button.tsx';
import { Bars } from '../ui/SpeakButton.tsx';
import { Words } from '../ui/Words.tsx';
import css from './Cover.module.css';

const { opener, video } = lesson;
/** What the waiter says to that in the video. */
const reply = video.lines.find(({ voice }) => voice === 'waiter')!;

export function Cover({ onNext }: SlideProps) {
  const { speaking, voice, speak, stop } = useSpeech();
  const start = useEntrance()(0);
  const moment = useStory(COLD_DISH, start);
  const served = start + SERVED;

  const line = speaking === reply.id ? reply : opener;
  const talking = speaking === line.id;
  const talk = () => (talking ? stop() : speak([opener, reply]));

  return (
    <div className={css.cover}>
      <div className={css.words}>
        <motion.p className={css.course} {...jolt(5, served + 0.16)}>
          <span className={css.unit}>{lesson.unit}</span>
          {lesson.lesson}, {lesson.level}
        </motion.p>
        <h2 data-slide-title tabIndex={-1} className={css.title}>
          <span className="visually-hidden">{lesson.title}</span>
          {lesson.title.split(' ').map((word) => (
            <Jumping key={word} word={word} from={served} />
          ))}
        </h2>
        <motion.p className={css.intro} {...jolt(4, served + 0.2)}>
          {lesson.intro}
        </motion.p>
        <motion.div {...jolt(6, served + 0.24)}>
          <Button look="primary" size="l" iconAfter={<ArrowRight aria-hidden="true" />} onClick={onNext}>
            Start the lesson
          </Button>
        </motion.div>
      </div>

      <div className={css.scene}>
        <div className={css.art}>
          <DiningRoom
            title="A waiter lifts the cover off a plate of pasta. The pasta is cold, and the customer is not happy."
            moment={moment}
            enter={start}
            speaker={talking ? (line === reply ? 'waiter' : 'customer') : null}
            voice={talking ? (voice ?? true) : null}
            onCustomer={talk}
          />
          {moment.over && (
            <motion.div
              className={css.pop}
              initial={{ scale: 0, rotate: 5 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={settle}
            >
              <button
                type="button"
                className={css.bubble}
                data-who={line.voice}
                aria-pressed={talking}
                aria-label={`${talking ? 'Stop' : 'Listen'}: ${line.text}`}
                onClick={talk}
              >
                {talking ? <Bars /> : <Volume2 aria-hidden="true" />}
                <span>
                  <Words line={line} voice={voice} />
                </span>
                <svg className={css.tail} viewBox="0 0 40 34" aria-hidden="true">
                  <path d="M0 0C6 14 6 24 1 34 18 30 32 18 38 0z" />
                </svg>
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

/** The dish lands so hard that the letters of the title jump, the nearest ones first. */
function Jumping({ word, from }: { word: string; from: number }) {
  return (
    <span aria-hidden="true" className={css.word}>
      {[...word].map((letter, index) => (
        <motion.span key={`${letter}${index}`} {...jolt(20 + index, from + (word.length - index) * 0.022)}>
          {letter}
        </motion.span>
      ))}
    </span>
  );
}
