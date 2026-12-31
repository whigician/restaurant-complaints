import { useMemo, useState } from 'react';
import type { MatchSet } from '../../content/types.ts';
import { useActivity } from '../../lib/Progress.tsx';
import { ding, fanfare, thud } from '../../lib/sounds.ts';
import { useSpeech } from '../../lib/Speech.tsx';
import type { Place } from '../../motion/useArrival.ts';
import type { NoticeKind } from '../../ui/Notice.tsx';
import { choicesFor } from './choices.ts';

export interface MatchingRules {
  set: MatchSet;
  /** Offer at most this many replies at a time. Leave out to offer all that are left. */
  offer?: number;
  /** The pair on screen, controlled from outside so the picture can choose it too. */
  current: string;
  onCurrent: (id: string) => void;
  onWrong?: () => void;
}

interface Feedback {
  pair: string;
  tried: string[];
  kind: NoticeKind;
  text: string;
}

/** The rules of matching: what is offered, what every answer does, and what comes next. It draws nothing. */
export function useMatching({ set, offer = Infinity, current, onCurrent, onWrong }: MatchingRules) {
  const ids = useMemo(() => set.pairs.map((pair) => pair.id), [set]);
  const activity = useActivity(`match-${set.id}`, ids);
  const { speak, stop } = useSpeech();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  /** Where the card with the right reply was, so the reply can come from there. */
  const [flown, setFlown] = useState<{ pair: string; from?: Place } | null>(null);

  const pair = set.pairs.find((item) => item.id === current) ?? set.pairs[0]!;
  const solved = activity.solved.has(pair.id);
  const choices = solved ? [] : choicesFor(pair, set.pairs, activity.solved, offer, set.id);

  // Feedback belongs to one pair; moving on leaves it behind.
  const notice = feedback?.pair === pair.id ? feedback : null;
  const tried = notice?.tried ?? [];

  const answer = (id: string, from?: Place) => {
    if (solved) return;
    if (id !== pair.id) {
      activity.miss();
      thud();
      onWrong?.();
      setFeedback({ pair: pair.id, tried: [...tried, id], kind: 'bad', text: 'Not that one. Read the line again.' });
      return;
    }
    setFlown({ pair: pair.id, from });
    activity.solve(pair.id);
    setFeedback(null);
    if (activity.solved.size === ids.length - 1) fanfare();
    else ding();
    speak(pair.reply);
  };

  const showAnswer = (from?: Place) => {
    setFlown({ pair: pair.id, from });
    activity.solve(pair.id, true);
    setFeedback({ pair: pair.id, tried, kind: 'hint', text: 'Here is the answer. Listen, then read it aloud.' });
    speak(pair.reply);
  };

  /** The next pair that is still open, starting again at the top when the rest is done. */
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

  return {
    activity,
    pair,
    solved,
    choices,
    notice,
    tried,
    flown: flown?.pair === pair.id ? flown.from : undefined,
    answer,
    showAnswer,
    goOn,
    restart,
  };
}
