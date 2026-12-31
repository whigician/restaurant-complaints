import { useEffect, useState, type RefObject } from 'react';
import { useClip, type ClipVersion } from '../activities/video/useClip.ts';
import { lesson } from '../content/lesson.ts';
import type { Question } from '../content/types.ts';
import { useActivity } from '../lib/Progress.tsx';
import { print } from '../lib/sounds.ts';

const clip = lesson.video;
const { questions } = clip;
const QUESTION_IDS = questions.map((question) => question.id);

interface Places {
  /** Where the video goes. */
  host: RefObject<HTMLElement | null>;
  /** Where the questions are printed. */
  panel: RefObject<HTMLElement | null>;
}

export type VideoQuiz = ReturnType<typeof useVideoQuiz>;

/** The clip and its questions. In quiz mode every question stops the clip and is printed. */
export function useVideoQuiz(quiz: boolean, version: ClipVersion, { host, panel }: Places) {
  const [askingId, setAskingId] = useState<string | null>(null);
  const activity = useActivity('quiz', QUESTION_IDS);

  // An open question waits here while the learner goes back to plain watching.
  const asking = quiz ? (questions.find((question) => question.id === askingId) ?? null) : null;
  const upcoming = questions.find((question) => !activity.solved.has(question.id)) ?? null;

  const controls = useClip(clip, version, host, (from, to) => {
    if (!quiz) return undefined;
    const due = questions.find(
      (question) => question.at > from && question.at <= to && !activity.solved.has(question.id),
    );
    if (due) ask(due);
    return due?.at;
  });
  const { play, pause, seek, finish } = controls;

  function ask(question: Question) {
    setAskingId(question.id);
    print();
    // On a phone the ticket is below the video: bring it up.
    requestAnimationFrame(() => {
      if (panel.current && panel.current.offsetTop > 0)
        void panel.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  const jumpTo = (question: Question) => {
    pause();
    seek(question.at);
    ask(question);
  };

  const resume = () => {
    const last = asking?.at === controls.duration;
    setAskingId(null);
    if (activity.done) {
      finish();
      print();
    } else if (last) finish();
    else play();
  };

  const replay = (question: Question) => {
    setAskingId(null);
    seek(question.replayFrom);
    play();
  };

  // Changing mode stops the player. A quiz that has not begun starts from the top.
  const begun = activity.solved.size > 0;
  const fresh = quiz && !begun && !askingId;
  useEffect(() => {
    pause();
    if (fresh) seek(0);
    // Only when the mode changes, not when an answer does.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quiz]);

  return { controls, activity, asking, upcoming, begun, jumpTo, resume, replay };
}
