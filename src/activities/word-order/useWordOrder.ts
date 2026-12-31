import { arrayMove } from '@dnd-kit/sortable';
import { useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import type { OrderState } from '../../art/Crew.tsx';
import type { Line } from '../../content/types.ts';
import { scramble } from '../../lib/shuffle.ts';
import { thud } from '../../lib/sounds.ts';
import { useSpeech } from '../../lib/Speech.tsx';
import type { NoticeKind } from '../../ui/Notice.tsx';
import { placesRight, wordsOf } from '../answers.ts';

export interface WordOrderEvents {
  onSolve: (shown: boolean) => void;
  onMiss: () => void;
  onOrder: (order: OrderState) => void;
}

/** The rules of one sentence: which word is where, and what every move, check and hint does. It draws nothing. */
export function useWordOrder(
  sentence: Line,
  solved: boolean,
  rail: RefObject<HTMLElement | null>,
  { onSolve, onMiss, onOrder }: WordOrderEvents,
) {
  const words = useMemo(() => wordsOf(sentence.text), [sentence]);
  const right = useMemo(() => words.map((_, index) => index), [words]);
  const [order, setOrder] = useState(() => (solved ? right : scramble(words, sentence.id)));
  const [checked, setChecked] = useState<boolean[] | null>(null);
  const [notice, setNotice] = useState<{ kind: NoticeKind; text: string } | null>(null);
  /** For screen readers. */
  const [said, setSaid] = useState('');
  /** The word waiting for a place, for anyone who would rather press than drag. */
  const [picked, setPicked] = useState<number | null>(null);
  /** Goes up with every check, to ring the bell and shake the tickets. */
  const [rings, setRings] = useState(0);
  /** The word last moved with the keyboard. Focus stays with it, wherever it lands. */
  const moved = useRef<number | null>(null);
  const { speak } = useSpeech();

  useLayoutEffect(() => {
    if (moved.current === null) return;
    rail.current?.querySelector<HTMLElement>(`[data-word="${moved.current}"]`)?.focus();
    moved.current = null;
  }, [order, rail]);

  /** Takes the ticket at one place to another. */
  const move = (from: number, to: number) => {
    if (solved || to < 0 || to >= order.length || from === to) return;
    setOrder((all) => arrayMove(all, from, to));
    setChecked(null);
    setNotice(null);
    onOrder('waiting');
    setSaid(`${words[order[from]!]}, place ${to + 1} of ${order.length}`);
  };

  /** The first press picks a word up, the second puts it down. */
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

  /** One place to the left (-1) or to the right (1). */
  const step = (place: number, by: -1 | 1) => {
    const target = place + by;
    if (target < 0 || target >= order.length) return;
    moved.current = order[place]!;
    move(place, target);
  };

  /** Rings the bell. */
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

  /** Puts down a word that was picked up with a press. */
  const letGo = () => setPicked(null);

  return { words, order, checked, notice, said, picked, rings, move, press, step, letGo, check, hint, show };
}
