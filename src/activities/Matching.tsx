import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDndMonitor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { ArrowRight, Eye, GripVertical, RotateCcw } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { useMemo, useRef, useState, type ReactNode, type Ref } from 'react';
import type { MatchPair, MatchSet } from '../content/types.ts';
import { useActivity } from '../lib/Progress.tsx';
import { ding, fanfare, thud } from '../lib/sounds.ts';
import { useSpeech } from '../lib/Speech.tsx';
import { useEntrance } from '../motion/Entrance.tsx';
import { paper, settle } from '../motion/springs.ts';
import { useArrival, type Place } from '../motion/useArrival.ts';
import { Bubble } from '../ui/Bubble.tsx';
import { Button } from '../ui/Button.tsx';
import { Notice, type NoticeKind } from '../ui/Notice.tsx';
import { Scoreboard } from '../ui/Scoreboard.tsx';
import { choicesFor } from './answers.ts';
import css from './Matching.module.css';

interface MatchingProps {
  set: MatchSet;
  /** Offer this many replies at a time. Leave out to offer all that are left. */
  offer?: number;
  /** The pair on screen, controlled from outside so the picture can choose it too. */
  current: string;
  onCurrent: (id: string) => void;
  /** What to do when every pair is matched. */
  finished: ReactNode;
  onWrong?: () => void;
}

interface Feedback {
  pair: string;
  tried: string[];
  kind: NoticeKind;
  text: string;
}

export function Matching({ set, offer = Infinity, current, onCurrent, finished, onWrong }: MatchingProps) {
  const ids = useMemo(() => set.pairs.map((pair) => pair.id), [set]);
  const activity = useActivity(`match-${set.id}`, ids);
  const { speak, stop } = useSpeech();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  /** Where the card with the right reply was, so the reply can come from there. */
  const [flown, setFlown] = useState<{ pair: string; from?: Place } | null>(null);
  const next = useRef<HTMLButtonElement>(null);

  const sensors = useSensors(
    // A short press counts as choosing. Moving starts a drag; on touch, holding does, so a swipe still scrolls.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor, { keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space'] } }),
  );

  const pair = set.pairs.find((item) => item.id === current) ?? set.pairs[0]!;
  const solved = activity.solved.has(pair.id);
  const open = set.pairs.filter((item) => !activity.solved.has(item.id));
  const choices = solved ? [] : choicesFor(pair, open, offer, set.id);

  // Feedback belongs to one pair; moving on leaves it behind.
  const own = feedback?.pair === pair.id ? feedback : null;
  const tried = own?.tried ?? [];

  const answer = (id: string, from?: Place) => {
    if (solved) return;
    if (id === pair.id) {
      setFlown({ pair: pair.id, from });
      activity.solve(pair.id);
      setFeedback(null);
      if (open.length === 1) fanfare();
      else ding();
      speak(pair.reply);
      requestAnimationFrame(() => next.current?.focus({ preventScroll: true }));
    } else {
      activity.miss();
      thud();
      onWrong?.();
      setFeedback({ pair: pair.id, tried: [...tried, id], kind: 'bad', text: 'Not that one. Read the line again.' });
    }
  };

  const list = useRef<HTMLDivElement>(null);
  const showAnswer = () => {
    const card = list.current?.querySelector(`[data-card="${pair.id}"]`);
    setFlown({ pair: pair.id, from: card?.getBoundingClientRect() });
    activity.solve(pair.id, true);
    setFeedback({ pair: pair.id, tried, kind: 'hint', text: 'Here is the answer. Listen, then read it aloud.' });
    speak(pair.reply);
  };

  const goOn = () => {
    stop();
    const after = set.pairs.slice(set.pairs.indexOf(pair) + 1);
    const following = [...after, ...set.pairs].find((item) => !activity.solved.has(item.id));
    if (!following) return;
    onCurrent(following.id);
    speak(following.prompt);
  };

  const restart = () => {
    stop();
    activity.restart();
    onCurrent(ids[0]!);
    setFeedback(null);
  };

  const held = choices.find((choice) => choice.id === dragging);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={({ active }) => setDragging(String(active.id))}
      onDragCancel={() => setDragging(null)}
      onDragEnd={({ active, over }) => {
        setDragging(null);
        if (over) answer(String(active.id), active.rect.current.translated ?? undefined);
      }}
    >
      <div className={css.matching}>
        <Scoreboard activity={activity} />

        <div className={css.talk} key={pair.id}>
          <Asked>
            <Bubble look="ask" tail="left" who={set.promptName} line={pair.prompt} />
          </Asked>
          {solved ? (
            <Reply from={flown?.pair === pair.id ? flown.from : undefined}>
              {(arriving) => (
                <Bubble look="help" tail="right" who={set.replyName} line={pair.reply} turned={arriving} />
              )}
            </Reply>
          ) : (
            <Slot name={set.replyName} dragging={dragging !== null} refused={tried.length} />
          )}
        </div>

        <AnimatePresence mode="popLayout">
          {solved ? (
            <motion.div
              key={`done-${pair.id}`}
              className={css.actions}
              initial={{ scale: 0.8, y: 24, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={{ ...settle, delay: 0.3 }}
            >
              <Notice kind={own?.kind ?? null}>{own?.text}</Notice>
              {activity.done ? (
                <div className={css.done}>
                  <p>{set.done}</p>
                  <div>
                    {finished}
                    <Button look="quiet" icon={<RotateCcw aria-hidden="true" />} onClick={restart}>
                      Start again
                    </Button>
                  </div>
                </div>
              ) : (
                <Button ref={next} look="primary" size="l" iconAfter={<ArrowRight aria-hidden="true" />} onClick={goOn}>
                  {set.next}
                </Button>
              )}
            </motion.div>
          ) : (
            <Cards key={pair.id} ref={list} few={offer <= 3} right={pair.id}>
              {choices.map((choice) => ({
                id: choice.id,
                card: (
                  <Choice pair={choice} tried={tried.includes(choice.id)} onPick={(from) => answer(choice.id, from)} />
                ),
              }))}
              <Notice kind={own?.kind ?? null}>{own?.text}</Notice>
              <Button look="quiet" icon={<Eye aria-hidden="true" />} onClick={showAnswer}>
                Show answer
              </Button>
            </Cards>
          )}
        </AnimatePresence>
      </div>

      <DragOverlay dropAnimation={{ duration: 460, easing: 'cubic-bezier(0.2, 1.25, 0.4, 1)' }}>
        {held && <Held text={held.reply.text} />}
      </DragOverlay>
    </DndContext>
  );
}

/** A complaint pops out of its tail, like every speech bubble in this lesson. */
function Asked({ children }: { children: ReactNode }) {
  const at = useEntrance(0.07, 0.8);
  return (
    <motion.div
      className={css.ask}
      initial={{ scale: 0.3, rotate: -9, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={{ ...settle, delay: at(1), opacity: { duration: 0.1, delay: at(1) } }}
    >
      {children}
    </motion.div>
  );
}

/** The chosen card itself becomes the reply: it flies up from the list and turns into a bubble. */
function Reply({ from, children }: { from?: Place; children: (arriving: boolean) => ReactNode }) {
  const arriving = useArrival<HTMLDivElement>(from);
  return (
    <div ref={arriving} className={css.reply}>
      {children(from !== undefined)}
    </div>
  );
}

interface CardsProps {
  ref: Ref<HTMLDivElement>;
  few: boolean;
  /** The card that leaves through the reply, not with the others. */
  right: string;
  children: [cards: { id: string; card: ReactNode }[], notice: ReactNode, help: ReactNode];
}

/** The replies, dealt like cards. When one is taken the rest fall off the table. */
function Cards({ ref, few, right, children: [cards, notice, help] }: CardsProps) {
  const at = useEntrance(0.06, 0.8);
  const present = useIsPresent();
  return (
    <motion.div ref={ref} className={css.pick} inert={!present} exit={{ transition: { duration: 0.42 } }}>
      <ul className={css.choices} data-few={few || undefined}>
        {cards.map(({ id, card }, index) => (
          <motion.li
            key={id}
            initial={{ x: 300, y: 46 + index * 6, rotate: 13 - (index % 3) * 5, opacity: 0 }}
            animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
            exit={
              id === right
                ? { opacity: 0, transition: { duration: 0 } }
                : {
                    y: 190,
                    rotate: index % 2 ? 14 : -14,
                    opacity: 0,
                    transition: { duration: 0.36, delay: index * 0.025, ease: [0.5, 0, 0.9, 0.6] },
                  }
            }
            transition={{ ...paper, delay: at(3 + index), opacity: { duration: 0.08, delay: at(3 + index) } }}
          >
            {card}
          </motion.li>
        ))}
      </ul>
      <motion.div
        className={css.help}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.1 } }}
        transition={{ delay: at(4 + cards.length), duration: 0.2 }}
      >
        {notice}
        {help}
      </motion.div>
    </motion.div>
  );
}

function Slot({ name, dragging, refused }: { name: string; dragging: boolean; refused: number }) {
  const at = useEntrance(0.07, 0.8);
  const { setNodeRef, isOver } = useDroppable({ id: 'reply' });
  return (
    <motion.div
      ref={setNodeRef}
      className={css.slot}
      data-ready={dragging || undefined}
      data-over={isOver || undefined}
      initial={{ opacity: 0, scaleX: 0.7 }}
      animate={{ opacity: 1, scaleX: 1 }}
      transition={{ ...settle, delay: at(2) }}
    >
      <svg aria-hidden="true">
        <rect key={refused} data-refused={refused > 0 || undefined} />
      </svg>
      <p>
        <b>{name}</b>
        Choose the best reply, or drag it here
      </p>
    </motion.div>
  );
}

/** The card in the learner's hand. It hangs back when it is moved fast. */
function Held({ text }: { text: string }) {
  const x = useMotionValue(0);
  const drag = useTransform(useVelocity(x), [-1600, 1600], [15, -15], { clamp: true });
  const rotate = useSpring(drag, { stiffness: 260, damping: 15 });
  useDndMonitor({ onDragMove: ({ delta }) => x.set(delta.x) });
  return (
    <motion.div
      className={`${css.choice} ${css.held}`}
      style={{ rotate }}
      initial={{ scale: 1 }}
      animate={{ scale: 1.05 }}
      transition={settle}
    >
      {text}
    </motion.div>
  );
}

function Choice({ pair, tried, onPick }: { pair: MatchPair; tried: boolean; onPick: (from: Place) => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: pair.id });
  return (
    <button
      ref={setNodeRef}
      type="button"
      className={css.choice}
      data-card={pair.id}
      data-tried={tried || undefined}
      data-dragging={isDragging || undefined}
      {...listeners}
      aria-describedby={attributes['aria-describedby']}
      onClick={({ currentTarget }) => onPick(currentTarget.getBoundingClientRect())}
    >
      <GripVertical aria-hidden="true" />
      <span>{pair.reply.text}</span>
    </button>
  );
}
