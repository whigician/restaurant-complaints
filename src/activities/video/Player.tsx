import {
  Captions,
  CaptionsOff,
  ExternalLink,
  Clapperboard,
  LoaderCircle,
  Play,
  Rewind,
  RotateCcw,
  Turtle,
  Video,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ComponentType, CSSProperties, ReactNode, RefObject } from 'react';
import type { Question, VideoClip, Voice as Speaker } from '../../content/types.ts';
import type { Voice } from '../../lib/voice.ts';
import { settle, snap } from '../../motion/springs.ts';
import { Button } from '../../ui/Button.tsx';
import css from './Player.module.css';
import type { ClipControls, ClipVersion } from './useClip.ts';

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

export interface PictureProps {
  time: number;
  /** Who is speaking, and the line itself for the lips. */
  speaker: Speaker | null;
  voice: Voice | null;
  /** A play button is about to cover the middle. */
  waiting: boolean;
}

interface PlayerProps {
  clip: VideoClip;
  controls: ClipControls;
  version: ClipVersion;
  onVersion: (version: ClipVersion) => void;
  host: RefObject<HTMLDivElement | null>;
  /** Stands in for the video before it plays, and is the cartoon version. */
  Picture: ComponentType<PictureProps>;
  /** Question marks on the timeline. Leave out for plain watching. */
  questions?: readonly Question[];
  answered?: ReadonlySet<string>;
  asking?: string | null;
  onQuestion?: (question: Question) => void;
  /** Shown in place of the picture when the clip is over. */
  ending: ReactNode;
  /** Whether the script is open. Leave out both where there is no script to hide. */
  script?: boolean;
  onScript?: (open: boolean) => void;
}

export function Player({
  clip,
  controls,
  version,
  onVersion,
  host,
  Picture,
  questions = [],
  answered,
  asking,
  onQuestion,
  ending,
  script,
  onScript,
}: PlayerProps) {
  const { status, time, duration, rate, line, voice, play, pause, seek, setRate, reset } = controls;
  const playing = status === 'playing';
  const embedded = version === 'video' && status !== 'idle' && status !== 'ended' && status !== 'failed';
  // While a question is open the ticket is what matters, so the big button stays away.
  const waiting = !asking && (status === 'idle' || (version === 'cartoon' && status === 'paused'));
  const toggle = () => (playing ? pause() : play());

  return (
    <div className={css.player}>
      <div className={css.body}>
        <div className={css.screen}>
          <div ref={host} className={css.host} hidden={!embedded} />

          {!embedded && (
            <Picture
              time={time}
              speaker={playing ? (clip.lines[line]?.voice ?? null) : null}
              voice={voice}
              waiting={waiting}
            />
          )}

          {status === 'loading' && (
            <p className={css.loading} role="status">
              <LoaderCircle aria-hidden="true" /> Loading the video
            </p>
          )}

          <AnimatePresence>
            {waiting && (
              <motion.button
                key="start"
                type="button"
                className={css.start}
                aria-label={version === 'cartoon' ? 'Play the cartoon' : 'Play the video'}
                onClick={play}
                exit={{ opacity: 0, transition: { duration: 0.18, delay: 0.06 } }}
              >
                <motion.span
                  initial={{ scale: 0, rotate: -60 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 1.5 }}
                  transition={settle}
                >
                  <Play aria-hidden="true" />
                </motion.span>
              </motion.button>
            )}
          </AnimatePresence>

          {status === 'ended' && <div className={css.over}>{ending}</div>}

          {status === 'failed' && (
            <div className={css.over} role="alert">
              <h3>The video cannot play here</h3>
              <p>
                Some schools and networks block YouTube. The cartoon has the same conversation and the same questions.
              </p>
              <div>
                <Button look="primary" icon={<Clapperboard aria-hidden="true" />} onClick={() => onVersion('cartoon')}>
                  Watch the cartoon
                </Button>
                <Button icon={<RotateCcw aria-hidden="true" />} onClick={reset}>
                  Try the video again
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className={css.controls}>
          <div className={css.row}>
            <button
              type="button"
              className={css.play}
              aria-label={playing ? 'Pause' : 'Play'}
              onClick={toggle}
              disabled={status === 'loading'}
            >
              <PlayPause playing={playing} />
            </button>
            <button
              type="button"
              className={css.back}
              aria-label="Go back 5 seconds"
              title="Go back 5 seconds"
              onClick={() => seek(time - 5)}
            >
              <Rewind aria-hidden="true" />
            </button>

            <div className={css.timeline} style={{ '--at': time / duration } as CSSProperties}>
              <input
                type="range"
                min={0}
                max={duration}
                step={0.5}
                value={time}
                aria-label="Position in the conversation"
                aria-valuetext={`${clock(time)} of ${clock(duration)}`}
                onChange={(event) => seek(Number(event.target.value))}
              />
              {questions.map((question, index) => (
                <button
                  key={question.id}
                  type="button"
                  className={css.mark}
                  style={{ left: `${(question.at / duration) * 100}%` }}
                  data-state={asking === question.id ? 'asking' : answered?.has(question.id) ? 'done' : undefined}
                  aria-label={`Question ${index + 1}${answered?.has(question.id) ? ', answered' : ''}`}
                  title={`Question ${index + 1}`}
                  onClick={() => onQuestion?.(question)}
                >
                  {index + 1}
                </button>
              ))}
            </div>

            <span className={css.time}>
              {clock(time)} <i>/ {clock(duration)}</i>
            </span>
          </div>

          <div className={css.row}>
            <p className={css.credit}>
              {version === 'video' ? (
                <a href={`https://www.youtube.com/watch?v=${clip.youtubeId}`} target="_blank" rel="noreferrer">
                  {clip.channel}
                  <ExternalLink aria-label="on YouTube" />
                </a>
              ) : (
                'The same talk, as a cartoon'
              )}
            </p>
            <button
              type="button"
              className={`${css.option} ${css.speed}`}
              aria-pressed={rate !== 1}
              onClick={() => setRate(rate === 1 ? 0.75 : 1)}
            >
              <Turtle aria-hidden="true" />
              Slower
            </button>
            <button
              type="button"
              className={`${css.option} ${css.version}`}
              onClick={() => onVersion(version === 'video' ? 'cartoon' : 'video')}
            >
              {version === 'video' ? <Clapperboard aria-hidden="true" /> : <Video aria-hidden="true" />}
              {version === 'video' ? 'Cartoon version' : 'Video version'}
            </button>
            {onScript && (
              <button type="button" className={`${css.option} ${css.script}`} onClick={() => onScript(!script)}>
                {script ? <CaptionsOff aria-hidden="true" /> : <Captions aria-hidden="true" />}
                {script ? 'Hide script' : 'Show script'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Two bars that lean together into a triangle, and back. */
const SHAPES = {
  play: ['M8 5L13.5 8.5L13.5 15.5L8 19Z', 'M13.4 8.45L19 12L19 12L13.4 15.55Z'],
  pause: ['M7 5L10.6 5L10.6 19L7 19Z', 'M13.4 5L17 5L17 19L13.4 19Z'],
};

function PlayPause({ playing }: { playing: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {SHAPES[playing ? 'pause' : 'play'].map((d, index) => (
        <motion.path
          // The same two bars in both shapes.
          key={['left', 'right'][index]}
          initial={false}
          animate={{ d }}
          transition={snap}
        />
      ))}
    </svg>
  );
}
