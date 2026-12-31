import { ArrowRight, Play } from 'lucide-react';
import { Bill, Printer, QuestionTicket } from '../activities/video/Ticket.tsx';
import type { ClipVersion } from '../activities/video/useClip.ts';
import { lesson } from '../content/lesson.ts';
import { ding, fanfare, thud } from '../lib/sounds.ts';
import { Button } from '../ui/Button.tsx';
import { Scoreboard } from '../ui/Scoreboard.tsx';
import { Bars } from '../ui/SpeakButton.tsx';
import type { VideoQuiz } from './useVideoQuiz.ts';
import css from './Video.module.css';

const { questions } = lesson.video;

interface QuizPanelProps {
  quiz: VideoQuiz;
  version: ClipVersion;
  onNext: () => void;
}

/** Beside the video: the score, and the slip of paper that belongs to this moment. */
export function QuizPanel({ quiz, version, onNext }: QuizPanelProps) {
  const { controls, activity, asking, upcoming, begun, resume, replay } = quiz;
  const waiting = controls.status === 'playing' ? `next-${upcoming?.id}` : begun ? 'rest' : 'start';
  return (
    <>
      <div className={css.score}>
        <Scoreboard activity={activity} />
      </div>
      {/* One printer for every slip, so the old one is pushed out by the new one. */}
      <Printer slip={asking?.id ?? (activity.done ? 'bill' : waiting)}>
        {asking ? (
          <QuestionTicket
            key={asking.id}
            question={asking}
            number={questions.indexOf(asking) + 1}
            total={questions.length}
            solved={activity.solved.has(asking.id)}
            onRight={() => {
              activity.solve(asking.id);
              if (activity.solved.size === questions.length - 1) fanfare();
              else ding();
            }}
            onWrong={() => {
              activity.miss();
              thud();
            }}
            onShow={() => activity.solve(asking.id, true)}
            onReplay={() => replay(asking)}
            onContinue={resume}
          />
        ) : activity.done ? (
          <Bill
            questions={questions}
            activity={activity}
            onAgain={() => {
              activity.restart();
              controls.seek(0);
            }}
          >
            <Button look="primary" iconAfter={<ArrowRight aria-hidden="true" />} onClick={onNext}>
              Learn the new words
            </Button>
          </Bill>
        ) : (
          <Waiting quiz={quiz} version={version} />
        )}
      </Printer>
    </>
  );
}

/** Between two questions: listen, go on, or begin. */
function Waiting({ quiz, version }: Omit<QuizPanelProps, 'onNext'>) {
  const { controls, activity, upcoming, begun, jumpTo } = quiz;
  const { status, play } = controls;
  const left = questions.length - activity.solved.size;
  const number = questions.indexOf(upcoming!) + 1;

  if (status === 'playing') {
    return (
      <div className={css.wait}>
        <h3 data-focus tabIndex={-1}>
          <Bars /> Listen carefully
        </h3>
        <p>
          Question {number} is coming. The {version} will stop for you.
        </p>
        <Button look="quiet" className={css.skip} onClick={() => jumpTo(upcoming!)}>
          Skip to the question
        </Button>
      </div>
    );
  }

  if (status === 'ended' || begun) {
    return (
      <div className={css.wait}>
        <h3 data-focus tabIndex={-1}>
          {left} {left === 1 ? 'question' : 'questions'} to go
        </h3>
        <p>Pick up where you stopped.</p>
        <Button look="primary" size="l" onClick={() => jumpTo(upcoming!)}>
          Go to question {number}
        </Button>
      </div>
    );
  }

  return (
    <div className={css.wait}>
      <h3 data-focus tabIndex={-1}>
        {questions.length} questions, one conversation
      </h3>
      <p>Press play and listen. The {version} stops right after each answer, and the question prints here.</p>
      <Button look="primary" size="l" icon={<Play aria-hidden="true" />} onClick={play} disabled={status === 'loading'}>
        Start the quiz
      </Button>
    </div>
  );
}
