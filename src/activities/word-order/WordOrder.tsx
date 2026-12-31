import { ArrowRight, RotateCcw } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useMemo, useState, type ReactNode } from 'react';
import { Crew, type OrderState } from '../../art/Crew.tsx';
import { HeatLamp, PassPlate } from '../../art/Kitchen.tsx';
import type { OrderSet } from '../../content/types.ts';
import { useActivity } from '../../lib/Progress.tsx';
import { ding, fanfare } from '../../lib/sounds.ts';
import { useSpeech } from '../../lib/Speech.tsx';
import { Button } from '../../ui/Button.tsx';
import { Scoreboard } from '../../ui/Scoreboard.tsx';
import { Title } from '../../ui/Title.tsx';
import { Round } from './Round.tsx';
import css from './WordOrder.module.css';

interface WordOrderProps {
  set: OrderSet;
  /** Beside the scoreboard: switches between the two sets. */
  tabs: ReactNode;
  finished: ReactNode;
}

export function WordOrder({ set, tabs, finished }: WordOrderProps) {
  const ids = useMemo(() => set.sentences.map((sentence) => sentence.id), [set]);
  const activity = useActivity(`order-${set.id}`, ids);
  const [current, setCurrent] = useState(() => ids.find((id) => !activity.solved.has(id)) ?? ids.at(-1)!);
  /** Goes up with "Start again", to hang fresh tickets. */
  const [run, setRun] = useState(0);
  const sentence = set.sentences.find((item) => item.id === current)!;
  const solved = activity.solved.has(current);
  /** What the last press did to the order on the rail. The people at the pass react to it. */
  const [order, setOrder] = useState<OrderState>('waiting');
  const { speaking, voice } = useSpeech();

  const open = (id: string) => {
    setCurrent(id);
    setOrder('waiting');
  };

  const goOn = () => {
    const after = set.sentences.slice(set.sentences.indexOf(sentence) + 1);
    const next = [...after, ...set.sentences].find((item) => !activity.solved.has(item.id));
    if (next) open(next.id);
  };

  const restart = () => {
    activity.restart();
    open(ids[0]!);
    setRun(run + 1);
  };

  return (
    <div className={css.kitchen}>
      <div className={css.heading}>
        <Title>Put the words in order</Title>
        {tabs}
        <Scoreboard activity={activity} />
      </div>

      <div className={css.lamps} aria-hidden="true">
        {[0, 1, 2, 3].map((lamp) => (
          <HeatLamp key={lamp} order={lamp} bright={solved} />
        ))}
      </div>

      <div className={css.crew}>
        <Crew order={solved ? 'right' : order} voice={speaking === sentence.id ? voice : null} />
      </div>

      <AnimatePresence mode="popLayout">
        <Round
          key={`${sentence.id}-${run}`}
          sentence={sentence}
          solved={solved}
          onSolve={(shown) => {
            activity.solve(sentence.id, shown);
            if (!shown && activity.solved.size === ids.length - 1) fanfare();
            else if (!shown) ding();
          }}
          onMiss={activity.miss}
          onOrder={setOrder}
          after={
            activity.done ? (
              <div className={css.done}>
                <p>{set.done}</p>
                {finished}
                <Button look="quiet" icon={<RotateCcw aria-hidden="true" />} onClick={restart}>
                  Start again
                </Button>
              </div>
            ) : (
              <Button look="primary" size="l" data-focus iconAfter={<ArrowRight aria-hidden="true" />} onClick={goOn}>
                Next order
              </Button>
            )
          }
        />
      </AnimatePresence>

      <ol className={css.counter} aria-label="Sentences">
        {set.sentences.map((item, index) => {
          const done = activity.solved.has(item.id);
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-current={item.id === current || undefined}
                aria-label={`Sentence ${index + 1}${done ? ', finished' : ''}`}
                onClick={() => open(item.id)}
              >
                <PassPlate filled={done} fresh={item.id === current} />
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
