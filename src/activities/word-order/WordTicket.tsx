import { useDndMonitor } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { animate, motion, useMotionValue, usePresence, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useEntrance } from '../../motion/Entrance.tsx';
import { settle } from '../../motion/springs.ts';
import { useSwing } from '../../motion/useSwing.ts';
import css from './WordOrder.module.css';

/** The ticket in the learner's hand hangs from the fingers and swings behind them. */
export function HeldTicket({ word, units }: { word: string; units: number }) {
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

interface WordTicketProps {
  id: string;
  word: string;
  place: number;
  total: number;
  state?: 'right' | 'wrong';
  fixed: boolean;
  picked: boolean;
  rings: number;
  onPress: () => void;
  /** An arrow key: one place to the left or to the right. */
  onStep: (by: -1 | 1) => void;
}

/** One word on the rail. It arrives, swings and leaves on its own. */
export function WordTicket({ id, word, place, total, state, fixed, picked, rings, onPress, onStep }: WordTicketProps) {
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

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    onStep(event.key === 'ArrowLeft' ? -1 : 1);
  };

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
        onKeyDown={onKeyDown}
      >
        {word}
      </button>
    </motion.li>
  );
}
