import { ArrowRight, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { CoverTable, type Hold } from '../art/Plate.tsx';
import { lesson } from '../content/lesson.ts';
import { useSpeech } from '../lib/Speech.tsx';
import { useEntrance } from '../motion/Entrance.tsx';
import { IMPACT, jolt } from '../motion/jolt.ts';
import { settle } from '../motion/springs.ts';
import type { SlideProps } from '../reader/Reader.tsx';
import { Button } from '../ui/Button.tsx';
import { Bars } from '../ui/SpeakButton.tsx';
import { Words } from '../ui/Words.tsx';
import css from './Cover.module.css';

export function Cover({ onNext }: SlideProps) {
  const { speaking, voice, speak, stop } = useSpeech();
  const talking = speaking === lesson.opener.id;
  const landing = useEntrance()(0) + IMPACT;
  const [hold, setHold] = useState<Hold>('rest');

  return (
    <div className={css.cover}>
      <div className={css.words}>
        <motion.p className={css.course} {...jolt(7, landing + 0.16)}>
          {lesson.unit}
          <br />
          {lesson.lesson}, {lesson.level}
        </motion.p>
        <h2 data-slide-title tabIndex={-1} className={css.title}>
          <span className="visually-hidden">{lesson.title}</span>
          {lesson.title.split(' ').map((word) => (
            <Jumping key={word} word={word} from={landing} />
          ))}
        </h2>
        <motion.p className={css.intro} {...jolt(6, landing + 0.2)}>
          {lesson.intro}
        </motion.p>
        <motion.div {...jolt(9, landing + 0.24)}>
          <Button look="primary" size="l" iconAfter={<ArrowRight aria-hidden="true" />} onClick={onNext}>
            Start the lesson
          </Button>
        </motion.div>
      </div>

      <div className={css.table}>
        <CoverTable voice={talking ? (voice ?? true) : null} hold={hold} />
        <button
          type="button"
          className={css.plate}
          data-talking={talking || undefined}
          onPointerEnter={() => setHold('up')}
          onPointerLeave={() => setHold('rest')}
          onPointerDown={() => setHold('pressed')}
          onPointerUp={({ pointerType }) => setHold(pointerType === 'touch' ? 'rest' : 'up')}
          onClick={() => (talking ? stop() : speak(lesson.opener))}
        >
          <motion.span
            layout
            className={css.chip}
            style={{ borderRadius: 26 }}
            initial={{ scale: 0, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ ...settle, delay: landing + 0.3, layout: settle }}
          >
            <motion.span layout="position" className={css.chipText}>
              {talking ? <Bars /> : <Volume2 aria-hidden="true" />}
              {talking ? (
                <span>
                  “<Words line={lesson.opener} voice={voice} />”
                </span>
              ) : (
                'Listen to the plate'
              )}
            </motion.span>
          </motion.span>
        </button>
      </div>
    </div>
  );
}

/** The plate lands so hard that the letters of the title jump, the nearest ones first. */
function Jumping({ word, from }: { word: string; from: number }) {
  return (
    <span aria-hidden="true" className={css.word}>
      {[...word].map((letter, index) => (
        <motion.span key={`${letter}${index}`} {...jolt(26 + index, from + (word.length - index) * 0.022)}>
          {letter}
        </motion.span>
      ))}
    </span>
  );
}
