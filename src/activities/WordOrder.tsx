import {
  closestCenter,
  DndContext,
  DragOverlay,
  PointerSensor,
  useDndMonitor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove, SortableContext, useSortable } from '@dnd-kit/sortable';
import { ArrowRight, Eye, Lightbulb, RotateCcw } from 'lucide-react';
import {
  animate,
  AnimatePresence,
  motion,
  useAnimationFrame,
  useIsPresent,
  useMotionValue,
  usePresence,
  useReducedMotion,
} from 'motion/react';
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import { Crew, type OrderState } from '../art/Crew.tsx';
import { HeatLamp, PassPlate, ServiceBell } from '../art/Kitchen.tsx';
import type { Line, OrderSet } from '../content/types.ts';
import { useActivity } from '../lib/Progress.tsx';
import { scramble } from '../lib/shuffle.ts';
import { ding, fanfare, thud } from '../lib/sounds.ts';
import { useSpeech } from '../lib/Speech.tsx';
import { wordAt, type Voice } from '../lib/voice.ts';
import { useEntrance } from '../motion/Entrance.tsx';
import { settle } from '../motion/springs.ts';
import { useSwing } from '../motion/useSwing.ts';
import { Burst } from '../ui/Burst.tsx';
import { Button } from '../ui/Button.tsx';
import { Notice, type NoticeKind } from '../ui/Notice.tsx';
import { Scoreboard } from '../ui/Scoreboard.tsx';
import { SpeakButton } from '../ui/SpeakButton.tsx';
import { Title } from '../ui/Title.tsx';
import { Words } from '../ui/Words.tsx';
import { placesRight, wordsOf } from './answers.ts';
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
              <Button look="primary" size="l" data-next iconAfter={<ArrowRight aria-hidden="true" />} onClick={goOn}>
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

interface RoundProps {
  ref?: Ref<HTMLDivElement>;
  sentence: Line;
  solved: boolean;
  onSolve: (shown: boolean) => void;
  onMiss: () => void;
  onOrder: (order: OrderState) => void;
  after: ReactNode;
}

function Round({ ref, sentence, solved, onSolve, onMiss, onOrder, after }: RoundProps) {
  const words = useMemo(() => wordsOf(sentence.text), [sentence]);
  const right = useMemo(() => words.map((_, index) => index), [words]);
  const [order, setOrder] = useState(() => (solved ? right : scramble(words, sentence.id)));
  const [checked, setChecked] = useState<boolean[] | null>(null);
  const [notice, setNotice] = useState<{ kind: NoticeKind; text: string } | null>(null);
  const [said, setSaid] = useState('');
  const [held, setHeld] = useState<number | null>(null);
  /** The word waiting for a place, for anyone who would rather press than drag. */
  const [picked, setPicked] = useState<number | null>(null);
  /** Goes up with every check, to ring the bell and shake the tickets. */
  const [rings, setRings] = useState(0);
  const rail = useRef<HTMLUListElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const present = useIsPresent();
  /** The word last moved with the keyboard. Focus stays with it, wherever it lands. */
  const moved = useRef<number | null>(null);
  const { speaking, voice, speak } = useSpeech();
  const heard = speaking === sentence.id ? voice : null;
  const at = useEntrance();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  useEffect(() => {
    if (solved) area.current?.querySelector<HTMLElement>('[data-next]')?.focus({ preventScroll: true });
  }, [solved]);

  useLayoutEffect(() => {
    if (moved.current === null) return;
    rail.current?.querySelector<HTMLElement>(`[data-word="${moved.current}"]`)?.focus();
    moved.current = null;
  }, [order]);

  const move = (from: number, to: number) => {
    if (solved || to < 0 || to >= order.length || from === to) return;
    setOrder((all) => arrayMove(all, from, to));
    setChecked(null);
    setNotice(null);
    onOrder('waiting');
    setSaid(`${words[order[from]!]}, place ${to + 1} of ${order.length}`);
  };

  const press = (place: number) => {
    if (solved) return;
    const word = order[place]!;
    if (picked === null) {
      setPicked(word);
      setSaid(`${words[word]!} picked up. Now press its new place.`);
      return;
    }
    setPicked(null);
    if (picked === word) return;
    moved.current = picked;
    move(order.indexOf(picked), place);
  };

  const onKey = (event: KeyboardEvent, place: number) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const target = place + step;
    if (target < 0 || target >= order.length) return;
    moved.current = order[place]!;
    move(place, target);
  };

  const check = () => {
    setPicked(null);
    setRings((count) => count + 1);
    const places = placesRight(words, order);
    if (places.every(Boolean)) {
      setChecked(places);
      setNotice(null);
      onSolve(false);
      speak(sentence);
      return;
    }
    const count = places.filter(Boolean).length;
    setChecked(places);
    setNotice({
      kind: 'bad',
      text:
        count === 0
          ? 'Not yet. Which word starts the sentence?'
          : `Not yet. ${count} ${count === 1 ? 'word is' : 'words are'} right.`,
    });
    onMiss();
    onOrder('wrong');
    thud();
  };

  /** Puts the first misplaced word where it belongs. */
  const hint = () => {
    setPicked(null);
    const place = placesRight(words, order).indexOf(false);
    if (place < 0) return;
    const from = order.findIndex((index, position) => position >= place && words[index] === words[place]);
    const next = arrayMove(order, from, place);
    setOrder(next);
    setChecked(placesRight(words, next).map((ok, index) => ok && index <= place));
    onOrder('hint');
    setNotice({
      kind: 'hint',
      text: place === 0 ? `Start with “${words[0]}”.` : `“${words[place]}” comes after “${words[place - 1]}”.`,
    });
  };

  const show = () => {
    setOrder(right);
    setChecked(right.map(() => true));
    setNotice(null);
    onSolve(true);
    speak(sentence);
  };

  // Enough width for the whole sentence, so the words stay on one line wherever the screen allows it.
  const units = words.reduce((sum, word) => sum + word.length * 0.58 + 1.75, 0);

  return (
    <div ref={ref} className={css.round} inert={!present}>
      <div ref={area} className={css.inner}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={({ active }) => {
            setHeld(Number(active.id));
            setPicked(null);
          }}
          // Words differ in width and may wrap, so the row really reorders while a ticket is held over it.
          onDragOver={({ active, over }) =>
            over && move(order.indexOf(Number(active.id)), order.indexOf(Number(over.id)))
          }
          onDragEnd={() => setHeld(null)}
          onDragCancel={() => setHeld(null)}
        >
          <SortableContext items={order.map(String)} strategy={() => null} disabled={solved}>
            <ul
              ref={rail}
              className={css.rail}
              style={{ '--units': units } as CSSProperties}
              data-solved={solved || undefined}
              data-own-arrows
            >
              {order.map((index, place) => (
                <Ticket
                  key={index}
                  id={String(index)}
                  word={words[index]!}
                  place={place}
                  total={order.length}
                  state={checked ? (checked[place] ? 'right' : 'wrong') : undefined}
                  fixed={solved}
                  picked={picked === index}
                  rings={rings}
                  onPress={() => press(place)}
                  onKey={(event) => onKey(event, place)}
                />
              ))}
            </ul>
          </SortableContext>
          <DragOverlay dropAnimation={{ duration: 340, easing: 'cubic-bezier(0.2, 1.3, 0.4, 1)' }}>
            {held !== null && <Held word={words[held]!} units={units} />}
          </DragOverlay>
        </DndContext>
        <p className="visually-hidden" aria-live="polite">
          {said}
        </p>

        {/* When the sentence is read out, every word hops on its ticket. */}
        <ReadAloud rail={rail} order={order} heard={heard} />

        <motion.div className={css.pass} exit={{ opacity: 0, transition: { duration: 0.12 } }}>
          {solved ? (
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
                {rings > 0 && <Burst delay={0.3} />}
              </motion.div>
              <motion.div
                className={css.after}
                initial={{ scale: 0.7, y: 24, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                transition={{ ...settle, delay: 0.5 }}
              >
                {after}
              </motion.div>
            </div>
          ) : (
            <>
              <motion.div
                className={css.side}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ ...settle, delay: at(8) }}
              >
                <Notice kind={notice?.kind ?? null}>{notice?.text}</Notice>
                {!notice && (
                  <p className={css.tip}>
                    Drag a word to its place, or press the word and then the place. Then ring the bell.
                  </p>
                )}
              </motion.div>
              <motion.button
                type="button"
                className={css.bell}
                onClick={check}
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
                <Button look="quiet" icon={<Lightbulb aria-hidden="true" />} onClick={hint}>
                  Hint
                </Button>
                <Button look="quiet" icon={<Eye aria-hidden="true" />} onClick={show}>
                  Show answer
                </Button>
              </motion.div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}

/** Follows the voice and makes the ticket of each word hop as it is heard. */
function ReadAloud({
  rail,
  order,
  heard,
}: {
  rail: RefObject<HTMLUListElement | null>;
  order: readonly number[];
  heard: Voice | null;
}) {
  const still = useReducedMotion();
  const last = useRef(-1);
  useAnimationFrame(() => {
    const word = heard ? wordAt(heard) : -1;
    if (word === last.current) return;
    last.current = word;
    if (word < 0 || still) return;
    rail.current
      ?.querySelector(`[data-word="${order[word]}"]`)
      ?.animate(
        [
          { translate: '0 0' },
          { translate: '0 0.7rem', offset: 0.3 },
          { translate: '0 -0.2rem', offset: 0.65 },
          { translate: '0 0' },
        ],
        { duration: 420, easing: 'ease-out' },
      );
  });
  return null;
}

/** The ticket in the learner's hand hangs from the fingers and swings behind them. */
function Held({ word, units }: { word: string; units: number }) {
  const hand = useMotionValue(0);
  const [ticket] = useSwing<HTMLSpanElement>(hand);
  useDndMonitor({ onDragMove: ({ delta }) => hand.set(delta.x) });
  return (
    <span className={css.held} style={{ '--units': units } as CSSProperties}>
      <span ref={ticket} className={`torn ${css.ticket}`}>
        {word}
      </span>
    </span>
  );
}

interface TicketProps {
  id: string;
  word: string;
  place: number;
  total: number;
  state?: 'right' | 'wrong';
  fixed: boolean;
  picked: boolean;
  rings: number;
  onPress: () => void;
  onKey: (event: KeyboardEvent) => void;
}

function Ticket({ id, word, place, total, state, fixed, picked, rings, onPress, onKey }: TicketProps) {
  const { listeners, setNodeRef, isDragging } = useSortable({ id });
  const still = useReducedMotion();
  const [present, leave] = usePresence();
  const at = useEntrance(0.075, 0.9);

  // New tickets come along the rail from the right and stop with a jolt; finished ones go off to the left.
  const [start] = useState(() => (still ? 0 : Math.min(window.innerWidth, 1100)));
  const x = useMotionValue(start);
  const delay = at(place + 2);
  const arrival = useRef(delay);
  useEffect(() => {
    if (present) {
      const slide = animate(x, 0, { type: 'spring', stiffness: 95, damping: 17, delay: arrival.current });
      return () => slide.stop();
    }
    const slide = animate(x, still ? 0 : -1500, {
      duration: still ? 0 : 0.5,
      ease: [0.6, 0, 0.9, 0.6],
      onComplete: () => leave(),
    });
    return () => slide.stop();
  }, [present, leave, still, x]);

  const [ticket, push] = useSwing<HTMLButtonElement>(x, (place % 2 ? 1 : -1) * 0.8);

  // Moving along the rail makes it swing, and so does a check that finds it in the wrong place.
  const was = useRef(place);
  useEffect(() => {
    push(Math.max(-1, Math.min(1, was.current - place)) * -2.6);
    was.current = place;
  }, [place, push]);
  useEffect(() => {
    if (rings > 0 && state === 'wrong') push(place % 2 ? 3.4 : -3.4);
    // Only the ring of the bell matters here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rings]);

  return (
    <motion.li
      ref={setNodeRef}
      layout="position"
      transition={settle}
      className={css.place}
      style={{ x }}
      data-dragging={isDragging || undefined}
    >
      <button
        ref={ticket}
        type="button"
        className={`torn ${css.ticket}`}
        data-word={id}
        data-state={state}
        style={{ '--order': place } as CSSProperties}
        aria-label={`${word}, place ${place + 1} of ${total}`}
        aria-disabled={fixed || undefined}
        aria-pressed={fixed ? undefined : picked}
        {...(fixed ? {} : listeners)}
        onPointerEnter={({ movementX }) => push(Math.max(-3, Math.min(3, movementX * 0.16)))}
        onClick={onPress}
        onKeyDown={onKey}
      >
        {word}
      </button>
    </motion.li>
  );
}
