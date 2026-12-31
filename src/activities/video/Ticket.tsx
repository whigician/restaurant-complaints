import { Eye, Play, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion, useAnimate, useIsPresent, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type FormEvent, type ReactNode, type Ref } from 'react';
import type { Question } from '../../content/types.ts';
import type { Activity } from '../../lib/Progress.tsx';
import { useEntrance } from '../../motion/Entrance.tsx';
import { settle } from '../../motion/springs.ts';
import { Burst } from '../../ui/Burst.tsx';
import { Button } from '../../ui/Button.tsx';
import { Cross, Tick } from '../../ui/Marks.tsx';
import { isAccepted } from '../answers.ts';
import css from './Ticket.module.css';

/** Paper comes out line by line: a quick push, a tiny rest, the next push. */
const LINES = 13;
const feed = (time: number) => {
  const line = Math.min(Math.floor(time * LINES), LINES - 1);
  const push = Math.min((time * LINES - line) * 1.7, 1);
  return (line + push * push * (3 - 2 * push)) / LINES;
};
const FEEDING = 0.95;

/** The kitchen printer. A new slip tears off the old one and is printed line by line. */
export function Printer({ children, slip }: { children: ReactNode; slip: string }) {
  return (
    <div className={css.printer}>
      <div key={slip} className={css.slot} aria-hidden="true">
        <i />
      </div>
      <div className={css.window}>
        <AnimatePresence mode="popLayout">
          <Slip key={slip}>{children}</Slip>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Slip({ children, ref }: { children: ReactNode; ref?: Ref<HTMLDivElement> }) {
  const at = useEntrance(0.07, 0.9);
  const present = useIsPresent();
  const delay = at(3);
  return (
    <motion.div
      ref={ref}
      className={css.paper}
      inert={!present}
      initial={{ y: '-104%', rotateX: -26 }}
      animate={{ y: 0, rotateX: 0 }}
      exit={{
        x: [0, 6, 70],
        y: ['0%', '1.5%', '118%'],
        rotate: [0, 2.5, 15],
        transition: { duration: 0.5, times: [0, 0.24, 1], ease: ['easeOut', [0.5, 0, 0.95, 0.7]] },
      }}
      transition={{
        y: { duration: FEEDING, delay, ease: feed },
        // It hangs free once the last line is out, and swings to a rest.
        rotateX: { type: 'spring', stiffness: 60, damping: 5, delay: delay + FEEDING * 0.55 },
      }}
      style={{ transformPerspective: 900 }}
    >
      <div className={`torn ${css.sheet}`}>{children}</div>
    </motion.div>
  );
}

interface QuestionTicketProps {
  question: Question;
  number: number;
  total: number;
  solved: boolean;
  onRight: () => void;
  onWrong: () => void;
  onShow: () => void;
  onReplay: () => void;
  onContinue: () => void;
}

export function QuestionTicket({
  question,
  number,
  total,
  solved,
  onRight,
  onWrong,
  onShow,
  onReplay,
  onContinue,
}: QuestionTicketProps) {
  const [wrong, setWrong] = useState<string[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const goOn = useRef<HTMLButtonElement>(null);

  useEffect(() => heading.current?.focus({ preventScroll: true }), [question.id]);
  useEffect(() => {
    if (solved) goOn.current?.focus({ preventScroll: true });
  }, [solved]);

  const still = useReducedMotion();
  const [ticket, animate] = useAnimate<HTMLDivElement>();

  const answer = (value: string, right: boolean) => {
    if (solved) return;
    if (right) onRight();
    else {
      setWrong((all) => [...all, value]);
      onWrong();
      // The slip swings from the printer.
      if (!still) void animate(ticket.current, { rotate: [0, -1.7, 1.3, -0.8, 0.4, 0] }, { duration: 0.6 });
    }
  };

  return (
    <div ref={ticket} className={css.question}>
      <p className={css.number}>
        Question {number} of {total}
      </p>
      <h3 ref={heading} tabIndex={-1}>
        {question.prompt}
      </h3>

      {question.kind === 'choice' && (
        <ul className={css.options}>
          {question.options.map((option, index) => {
            const right = index === question.answer;
            return (
              <li key={option}>
                <Option
                  letter={'abc'[index]}
                  state={solved && right ? 'right' : wrong.includes(option) ? 'wrong' : undefined}
                  disabled={solved}
                  onPick={() => answer(option, right)}
                >
                  {option}
                </Option>
              </li>
            );
          })}
        </ul>
      )}

      {question.kind === 'truth' && (
        <ul className={`${css.options} ${css.pair}`}>
          {[true, false].map((value) => (
            <li key={String(value)}>
              <Option
                state={
                  solved && value === question.answer ? 'right' : wrong.includes(String(value)) ? 'wrong' : undefined
                }
                disabled={solved}
                onPick={() => answer(String(value), value === question.answer)}
              >
                {value ? 'True' : 'False'}
              </Option>
            </li>
          ))}
        </ul>
      )}

      {question.kind === 'blank' && (
        <Blank question={question} solved={solved} missed={wrong.length} onAnswer={answer} />
      )}

      <div role="status">
        {solved && (
          <p className={css.right}>
            <Tick />
            <span>{question.explain}</span>
          </p>
        )}
        {!solved && wrong.length > 0 && (
          <p className={css.hint} key={wrong.length}>
            <Cross />
            <span>Not yet. {question.hint}</span>
          </p>
        )}
      </div>

      {solved ? (
        <motion.div
          initial={{ scale: 0.7, y: 14, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ ...settle, delay: 0.35 }}
        >
          <Button ref={goOn} look="primary" size="l" icon={<Play aria-hidden="true" />} onClick={onContinue}>
            Keep watching
          </Button>
        </motion.div>
      ) : (
        <div className={css.help}>
          <Button look="quiet" icon={<RotateCcw aria-hidden="true" />} onClick={onReplay}>
            Watch that part again
          </Button>
          {wrong.length > 0 && (
            <Button look="quiet" icon={<Eye aria-hidden="true" />} onClick={onShow}>
              Show answer
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function Option({
  letter,
  state,
  disabled,
  onPick,
  children,
}: {
  letter?: string;
  state?: 'right' | 'wrong';
  disabled: boolean;
  onPick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" className={css.option} data-state={state} disabled={disabled} onClick={onPick}>
      {(letter || state) && (
        <span className={css.letter} aria-hidden="true">
          {state === 'right' ? <Tick /> : state === 'wrong' ? <Cross /> : letter}
          {state === 'right' && <Burst />}
        </span>
      )}
      <span>{children}</span>
      {state === 'wrong' && <span className="visually-hidden">, not correct</span>}
    </button>
  );
}

function Blank({
  question,
  solved,
  missed,
  onAnswer,
}: {
  question: Extract<Question, { kind: 'blank' }>;
  solved: boolean;
  missed: number;
  onAnswer: (value: string, right: boolean) => void;
}) {
  const [typed, setTyped] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (typed.trim()) onAnswer(typed, isAccepted(typed, question.accept));
  };
  return (
    <form className={css.blank} onSubmit={submit}>
      <p>
        {question.before}{' '}
        <input
          key={missed}
          className={missed > 0 && !solved ? css.missed : undefined}
          value={solved ? question.accept[0] : typed}
          readOnly={solved}
          aria-label="Missing word"
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          size={8}
          onChange={(event) => setTyped(event.target.value)}
        />
        {question.after}
      </p>
      {!solved && (
        <Button type="submit" look="primary" disabled={!typed.trim()}>
          Check
        </Button>
      )}
    </form>
  );
}

/** The end of the quiz, as the end of a meal: mistakes are taken off the bill, like the pasta was. */
export function Bill({
  questions,
  activity,
  onAgain,
  children,
}: {
  questions: readonly Question[];
  activity: Activity;
  onAgain: () => void;
  children: ReactNode;
}) {
  return (
    <div className={css.bill}>
      <h3 data-focus tabIndex={-1}>
        Your bill
      </h3>
      <ol>
        {questions.map((question) => (
          <li key={question.id}>
            <span>{question.kind === 'blank' ? `${question.before}…` : question.prompt}</span>
            <b>{question.short}</b>
          </li>
        ))}
      </ol>
      <dl>
        <div>
          <dt>Right answers</dt>
          <dd>
            {activity.correct} of {activity.total}
          </dd>
        </div>
        <div className={activity.mistakes ? css.struck : undefined}>
          <dt>Mistakes</dt>
          <dd>{activity.mistakes}</dd>
        </div>
      </dl>
      <p className={css.stamp}>
        {activity.mistakes ? 'We removed your mistakes from the bill.' : 'No mistakes. Perfect service.'}
      </p>
      <div className={css.help}>
        {children}
        <Button look="quiet" icon={<RotateCcw aria-hidden="true" />} onClick={onAgain}>
          Do it again
        </Button>
      </div>
    </div>
  );
}
