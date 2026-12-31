import { ArrowRight, ListChecks, Popcorn, RotateCcw } from 'lucide-react';
import { motion, useIsPresent, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Player, type PictureProps } from '../activities/video/Player.tsx';
import { QuizPanel } from '../activities/video/QuizPanel.tsx';
import { Script } from '../activities/video/Script.tsx';
import type { ClipVersion } from '../activities/video/useClip.ts';
import { useVideoQuiz } from '../activities/video/useVideoQuiz.ts';
import { RestaurantScene } from '../art/Restaurant.tsx';
import { lesson } from '../content/lesson.ts';
import { useActivity } from '../lib/Progress.tsx';
import { useEntrance } from '../motion/Entrance.tsx';
import { paper } from '../motion/springs.ts';
import { useSaved } from '../reader/hooks.ts';
import type { SlideProps } from '../reader/types.ts';
import { Button } from '../ui/Button.tsx';
import { Tabs } from '../ui/Tabs.tsx';
import { Title } from '../ui/Title.tsx';
import css from './Video.module.css';
import { sceneAt } from './videoScene.ts';

const clip = lesson.video;
const { questions, lines } = clip;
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
  const { solve: markWatched } = useActivity('watch', WATCHED, false);
  const state = useVideoQuiz(clip, quiz, version, { host, panel });
  const { controls, activity, asking, jumpTo } = state;
  const { status, line, voice, play, pause, seek } = controls;

  useEffect(() => {
    if (status === 'ended') markWatched('end');
  }, [status, markWatched]);

  // While the next slide is being uncovered, this one is still there. It should not be heard.
  const present = useIsPresent();
  useEffect(() => {
    if (!present) pause();
  }, [present, pause]);

  const showPanel = quiz || script;

  // On a short phone the script starts below the fold. Playing brings it up, next to the picture.
  const still = useReducedMotion();
  const following = !quiz && script && status === 'playing';
  useEffect(() => {
    if (following) void panel.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'nearest' });
  }, [following, still]);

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
            onVersion={(next) => {
              setVersion(next);
              controls.change(next);
            }}
            host={host}
            Picture={Picture}
            questions={quiz ? questions : undefined}
            answered={activity.solved}
            asking={asking?.id}
            onQuestion={jumpTo}
            {...(!quiz && { script, onScript: setScript })}
            ending={
              <Ending
                title={quiz && !activity.done ? 'The conversation is over' : '“It’s hot and tastes good now.”'}
                onAgain={play}
                onQuiz={quiz ? undefined : () => onGo('quiz')}
              />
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
            <QuizPanel
              quiz={state}
              version={version}
              finished={
                <Button look="primary" iconAfter={<ArrowRight aria-hidden="true" />} onClick={onNext}>
                  Learn the new words
                </Button>
              }
            />
          )}
        </div>
      )}
    </div>
  );
}

/** Over the picture when the clip has run out. */
function Ending({ title, onAgain, onQuiz }: { title: string; onAgain: () => void; onQuiz?: () => void }) {
  return (
    <>
      <h3>{title}</h3>
      <div>
        {onQuiz && (
          <Button look="primary" iconAfter={<ArrowRight aria-hidden="true" />} onClick={onQuiz}>
            Do the quiz
          </Button>
        )}
        <Button look={onQuiz ? undefined : 'primary'} icon={<RotateCcw aria-hidden="true" />} onClick={onAgain}>
          Play it again
        </Button>
      </div>
    </>
  );
}
