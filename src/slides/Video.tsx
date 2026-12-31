import { ArrowRight, ListChecks, Play, Popcorn, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Player, type PictureProps } from '../activities/video/Player.tsx';
import { Script } from '../activities/video/Script.tsx';
import { Bill, Printer, QuestionTicket } from '../activities/video/Ticket.tsx';
import { useClip, type ClipVersion } from '../activities/video/useClip.ts';
import { RestaurantScene } from '../art/Restaurant.tsx';
import { lesson } from '../content/lesson.ts';
import type { Question } from '../content/types.ts';
import { useActivity } from '../lib/Progress.tsx';
import { ding, fanfare, print, thud } from '../lib/sounds.ts';
import { useEntrance } from '../motion/Entrance.tsx';
import { paper } from '../motion/springs.ts';
import { useSaved } from '../reader/hooks.ts';
import type { SlideProps } from '../reader/Reader.tsx';
import { Button } from '../ui/Button.tsx';
import { Scoreboard } from '../ui/Scoreboard.tsx';
import { Bars } from '../ui/SpeakButton.tsx';
import { Tabs } from '../ui/Tabs.tsx';
import { Title } from '../ui/Title.tsx';
import css from './Video.module.css';
import { sceneAt } from './videoScene.ts';

const clip = lesson.video;
const { questions, lines } = clip;
const QUESTION_IDS = questions.map((question) => question.id);
const WATCHED = ['end'];

function Picture({ time, speaker, voice, waiting }: PictureProps) {
  return (
    <RestaurantScene
      {...sceneAt(time)}
      {...(waiting && { shot: 'wide' })}
      speaker={speaker === 'waiter' || speaker === 'customer' ? speaker : null}
      voice={voice}
      bare={waiting}
      title="A customer and a waiter talk across a restaurant table with a blue checked cloth."
    />
  );
}

/**
 * Slides 3 and 4 are one screen in two modes, so the video keeps its place:
 * "Watch" plays straight through beside the script, "Quiz" stops at each question.
 */
export default function Video({ meta, onNext, onGo }: SlideProps) {
  const quiz = meta.id === 'quiz';
  const host = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [version, setVersion] = useSaved<ClipVersion>('restaurant-complaints/clip', 'video');
  const [script, setScript] = useState(true);
  const at = useEntrance(0.07, 0.35);
  const [askingId, setAskingId] = useState<string | null>(null);
  const activity = useActivity('quiz', QUESTION_IDS);
  const { solve: markWatched } = useActivity('watch', WATCHED, false);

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
  const { status, line, voice, play, pause, seek, finish } = controls;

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

  useEffect(() => {
    if (status === 'ended') markWatched('end');
  }, [status, markWatched]);

  const showPanel = quiz || script;

  return (
    <div className={css.video} data-mode={quiz ? 'quiz' : 'watch'} data-wide={!showPanel || undefined}>
      <div className={css.main}>
        <div className={css.heading}>
          <Title>{quiz ? 'Let’s do the quiz' : 'Let’s watch this video'}</Title>
          <Tabs
            label="Mode"
            value={quiz ? 'quiz' : 'watch'}
            onChange={onGo}
            options={[
              { value: 'watch', label: 'Watch', icon: <Popcorn aria-hidden="true" /> },
              { value: 'quiz', label: 'Quiz', icon: <ListChecks aria-hidden="true" /> },
            ]}
          />
        </div>

        {/* Hung up like a picture: it drops the last bit and swings straight. */}
        <motion.div
          className={css.player}
          initial={{ y: -90, rotate: -3.5, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          transition={{ ...paper, delay: at(1), opacity: { duration: 0.1, delay: at(1) } }}
        >
          <Player
            clip={clip}
            controls={controls}
            version={version}
            onVersion={setVersion}
            host={host}
            Picture={Picture}
            questions={quiz ? questions : undefined}
            answered={activity.solved}
            asking={asking?.id}
            onQuestion={jumpTo}
            {...(!quiz && { script, onScript: setScript })}
            ending={
              <>
                <h3>{quiz && !activity.done ? 'The conversation is over' : '“It’s hot and tastes good now.”'}</h3>
                <div>
                  {quiz ? (
                    <Button look="primary" icon={<RotateCcw aria-hidden="true" />} onClick={play}>
                      Play it again
                    </Button>
                  ) : (
                    <>
                      <Button look="primary" iconAfter={<ArrowRight aria-hidden="true" />} onClick={() => onGo('quiz')}>
                        Do the quiz
                      </Button>
                      <Button icon={<RotateCcw aria-hidden="true" />} onClick={play}>
                        Play it again
                      </Button>
                    </>
                  )}
                </div>
              </>
            }
          />
        </motion.div>
      </div>

      {showPanel && (
        <div ref={panel} className={css.panel}>
          {!quiz && (
            <Script
              lines={lines}
              current={line}
              voice={voice}
              onPick={(line) => {
                seek(line.at);
                play();
              }}
            />
          )}

          {quiz && (
            <>
              <div className={css.score}>
                <Scoreboard activity={activity} />
              </div>
              {asking ? (
                <Printer slip={asking.id}>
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
                </Printer>
              ) : activity.done ? (
                <Printer slip="bill">
                  <Bill
                    questions={questions}
                    activity={activity}
                    onAgain={() => {
                      activity.restart();
                      seek(0);
                    }}
                  >
                    <Button look="primary" iconAfter={<ArrowRight aria-hidden="true" />} onClick={onNext}>
                      Learn the new words
                    </Button>
                  </Bill>
                </Printer>
              ) : (
                <Printer slip={status === 'playing' ? `next-${upcoming?.id}` : begun ? 'rest' : 'start'}>
                  <div className={css.wait}>
                    {status === 'playing' ? (
                      <>
                        <h3>
                          <Bars /> Listen carefully
                        </h3>
                        <p>
                          Question {questions.indexOf(upcoming!) + 1} is coming. The {version} will stop for you.
                        </p>
                        <Button look="quiet" className={css.skip} onClick={() => jumpTo(upcoming!)}>
                          Skip to the question
                        </Button>
                      </>
                    ) : status === 'ended' || begun ? (
                      <>
                        <h3>
                          {questions.length - activity.solved.size}{' '}
                          {questions.length - activity.solved.size === 1 ? 'question' : 'questions'} to go
                        </h3>
                        <p>Pick up where you stopped.</p>
                        <Button look="primary" size="l" onClick={() => jumpTo(upcoming!)}>
                          Go to question {questions.indexOf(upcoming!) + 1}
                        </Button>
                      </>
                    ) : (
                      <>
                        <h3>{questions.length} questions, one conversation</h3>
                        <p>
                          Press play and listen. The {version} stops right after each answer, and the question prints
                          here.
                        </p>
                        <Button
                          look="primary"
                          size="l"
                          icon={<Play aria-hidden="true" />}
                          onClick={play}
                          disabled={status === 'loading'}
                        >
                          Start the quiz
                        </Button>
                      </>
                    )}
                  </div>
                </Printer>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
