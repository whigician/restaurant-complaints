import { Ear, GraduationCap, ListMusic, RotateCcw, Square, Volume2 } from 'lucide-react';
import { motion, useIsPresent } from 'motion/react';
import { useEffect, useMemo, useState, type ComponentProps, type ReactNode } from 'react';
import { VocabularyPicture } from '../art/Vocabulary.tsx';
import { lesson } from '../content/lesson.ts';
import type { VocabularyItem } from '../content/types.ts';
import { useActivity } from '../lib/Progress.tsx';
import { shuffle } from '../lib/shuffle.ts';
import { ding, fanfare, thud } from '../lib/sounds.ts';
import { useSpeech } from '../lib/Speech.tsx';
import { useEntrance } from '../motion/Entrance.tsx';
import { paper, settle, travel } from '../motion/springs.ts';
import { useTilt } from '../motion/useTilt.ts';
import type { SlideProps } from '../reader/types.ts';
import { Burst } from '../ui/Burst.tsx';
import { Button } from '../ui/Button.tsx';
import { Scoreboard } from '../ui/Scoreboard.tsx';
import { Bars } from '../ui/SpeakButton.tsx';
import { Tabs } from '../ui/Tabs.tsx';
import { Title } from '../ui/Title.tsx';
import css from './Vocabulary.module.css';

const words = lesson.vocabulary;
const WORD_IDS = words.map((word) => word.id);

type Mode = 'learn' | 'find';

export default function Vocabulary({ onNext }: SlideProps) {
  const [mode, setMode] = useState<Mode>('learn');
  const { stop } = useSpeech();

  return (
    <div className={css.vocabulary}>
      <div className={css.heading}>
        <Title>New vocabulary</Title>
        <Tabs
          label="Mode"
          value={mode}
          onChange={(next) => {
            stop();
            setMode(next);
          }}
          options={[
            { value: 'learn', label: 'Learn', icon: <GraduationCap aria-hidden="true" /> },
            { value: 'find', label: 'Listen and find', icon: <Ear aria-hidden="true" /> },
          ]}
        />
      </div>
      {mode === 'learn' ? <Learn /> : <Find onNext={onNext} />}
    </div>
  );
}

function Learn() {
  const heard = useActivity('vocabulary', WORD_IDS, false);
  const { speaking, speak, stop } = useSpeech();
  const playing = words.some((word) => word.id === speaking);
  const [pointed, setPointed] = useState<string | null>(null);

  // A word counts as heard once it starts playing, on its own or in "Play all".
  const { solve } = heard;
  useEffect(() => {
    if (speaking && WORD_IDS.includes(speaking)) solve(speaking);
  }, [speaking, solve]);

  return (
    <>
      <div className={css.bar}>
        <p>
          <b>{heard.solved.size}</b> of <b>{words.length}</b> heard
        </p>
        <Button
          icon={playing ? <Square aria-hidden="true" /> : <ListMusic aria-hidden="true" />}
          onClick={() => (playing ? stop() : speak(words))}
        >
          {playing ? 'Stop' : 'Play all'}
        </Button>
      </div>
      <ul className={css.grid} data-playing={playing || undefined}>
        {words.map((word, index) => (
          <Dealt key={word.id} id={word.id} order={index}>
            <Card
              data-speaking={speaking === word.id || undefined}
              data-heard={heard.solved.has(word.id) || undefined}
              onClick={() => (speaking === word.id ? stop() : speak(word))}
              onPointerEnter={() => setPointed(word.id)}
              onPointerOut={() => setPointed(null)}
            >
              <Entry word={word} speaking={speaking === word.id} pointed={pointed === word.id} />
            </Card>
          </Dealt>
        ))}
      </ul>
    </>
  );
}

/**
 * A place in the grid. The first time, cards are dealt into it face down and turned over;
 * between the two exercises every card walks to its new place, which is a proper shuffle.
 */
function Dealt({ id, order, children }: { id: string; order: number; children: ReactNode }) {
  const at = useEntrance(0.055);
  const column = (order % 5) - 2;
  const delay = at(order + 1);
  return (
    <motion.li
      layoutId={id}
      layout="position"
      initial={{ x: `${column * -40}%`, y: '260%', rotate: column * 11 + 8 }}
      animate={{ x: 0, y: 0, rotate: 0 }}
      transition={{ ...travel, delay, rotate: { ...paper, delay }, layout: { ...travel, delay: order * 0.022 } }}
    >
      {children}
      <motion.span
        className={css.back}
        aria-hidden="true"
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={{ duration: 0.16, delay: delay + 0.26, ease: 'easeIn' }}
      />
    </motion.li>
  );
}

/** A card that can be pressed. It leans towards the pointer, and its picture is a little behind it. */
function Card({ children, ...rest }: ComponentProps<'button'>) {
  const tilt = useTilt();
  return (
    <button type="button" className={css.card} {...tilt} {...rest}>
      {children}
    </button>
  );
}

function Entry({ word, speaking, pointed }: { word: VocabularyItem; speaking: boolean; pointed: boolean }) {
  const { voice } = useSpeech();
  return (
    <>
      <span className={css.picture}>
        <VocabularyPicture id={word.id} lively={speaking || pointed} voice={speaking ? voice : null} />
        <span className={css.speaker}>{speaking ? <Bars /> : <Volume2 aria-hidden="true" />}</span>
      </span>
      <span className={css.text}>
        <b>{word.text}</b>
        <span>{word.meaning}</span>
        <span className="visually-hidden">, listen</span>
      </span>
    </>
  );
}

/** Hear a word, press its picture. The words themselves appear only once they are found. */
function Find({ onNext }: { onNext: () => void }) {
  const activity = useActivity('vocabulary-find', WORD_IDS);
  const { speaking, speak } = useSpeech();
  const [round, setRound] = useState(0);
  const [missed, setMissed] = useState<string[]>([]);
  /** Found just now, for the herbs. */
  const [just, setJust] = useState<string | null>(null);
  const cards = useMemo(() => shuffle(words, `cards-${round}`), [round]);
  const queue = useMemo(() => shuffle(words, `queue-${round}`), [round]);
  const target = queue.find((word) => !activity.solved.has(word.id));
  const targetId = target?.id;
  const present = useIsPresent();

  // Say each new word by itself, after a beat so the last answer can land. Not when the learner is leaving.
  useEffect(() => {
    if (!targetId || !present) return;
    const timer = setTimeout(() => speak(words.find((word) => word.id === targetId)!), 950);
    return () => clearTimeout(timer);
  }, [targetId, present, speak]);

  const pick = (word: VocabularyItem) => {
    if (!target || activity.solved.has(word.id)) return;
    if (word.id === target.id) {
      activity.solve(word.id);
      setJust(word.id);
      setMissed([]);
      if (activity.solved.size === words.length - 1) fanfare();
      else ding();
    } else {
      activity.miss();
      thud();
      setMissed((all) => [...all, word.id]);
    }
  };

  const again = () => {
    activity.restart();
    setRound(round + 1);
  };

  return (
    <>
      <div className={css.bar}>
        {target ? (
          <Button
            data-focus
            look="primary"
            size="l"
            icon={speaking === target.id ? <Bars /> : <Volume2 aria-hidden="true" />}
            onClick={() => speak(target)}
          >
            Which picture is it?
          </Button>
        ) : (
          <motion.div
            className={css.done}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={settle}
          >
            <p>You found all ten.</p>
            <Button data-focus look="primary" onClick={onNext}>
              Learn the expressions
            </Button>
            <Button look="quiet" icon={<RotateCcw aria-hidden="true" />} onClick={again}>
              Play again
            </Button>
          </motion.div>
        )}
        <div className={css.score}>
          <Scoreboard activity={activity} />
        </div>
      </div>
      <ul className={css.grid} data-mode="find">
        {cards.map((word, index) => {
          const found = activity.solved.has(word.id);
          return (
            <Dealt key={word.id} id={word.id} order={index}>
              <Card
                data-found={found || undefined}
                data-missed={missed.includes(word.id) || undefined}
                aria-label={found ? `${word.text}, found` : `Picture ${index + 1}`}
                // Not `disabled`: a card that was just found keeps the learner's place in the grid.
                aria-disabled={found || undefined}
                disabled={!target}
                onClick={() => pick(word)}
              >
                <span className={css.picture}>
                  <VocabularyPicture id={word.id} lively={found} />
                </span>
                {found && (
                  <span className={css.text}>
                    <b>{word.text}</b>
                    <span>{word.meaning}</span>
                  </span>
                )}
              </Card>
              {just === word.id && <Burst />}
            </Dealt>
          );
        })}
      </ul>
    </>
  );
}
