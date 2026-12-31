import { Captions, CaptionsOff, Clapperboard, ExternalLink, Rewind, Turtle, Video } from 'lucide-react';
import { motion } from 'motion/react';
import type { CSSProperties } from 'react';
import type { Question, VideoClip } from '../../content/types.ts';
import { snap } from '../../motion/springs.ts';
import css from './Player.module.css';
import type { ClipControls, ClipVersion } from './useClip.ts';

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

interface Marks {
  /** Question marks on the timeline. Leave out for plain watching. */
  questions?: readonly Question[];
  answered?: ReadonlySet<string>;
  asking?: string | null;
  onQuestion?: (question: Question) => void;
}

export interface ControlsProps extends Marks {
  clip: VideoClip;
  controls: ClipControls;
  version: ClipVersion;
  onVersion: (version: ClipVersion) => void;
  /** Whether the script is open. Leave out both where there is no script to hide. */
  script?: boolean;
  onScript?: (open: boolean) => void;
}

/** Everything under the screen: play, the timeline, speed, version and script. */
export function Controls({ clip, controls, version, onVersion, script, onScript, ...marks }: ControlsProps) {
  const { status, time, duration, rate, play, pause, seek, setRate } = controls;
  const playing = status === 'playing';
  return (
    <div className={css.controls}>
      <div className={css.row}>
        <button
          type="button"
          className={css.play}
          data-focus
          aria-label={playing ? 'Pause' : 'Play'}
          onClick={playing ? pause : play}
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

        <Timeline time={time} duration={duration} onSeek={seek} {...marks} />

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
  );
}

interface TimelineProps extends Marks {
  time: number;
  duration: number;
  onSeek: (seconds: number) => void;
}

/** Where we are in the clip, with a numbered mark for each question. */
function Timeline({ time, duration, onSeek, questions = [], answered, asking, onQuestion }: TimelineProps) {
  return (
    <div className={css.timeline} style={{ '--at': time / duration } as CSSProperties}>
      <input
        type="range"
        min={0}
        max={duration}
        step={0.5}
        value={time}
        aria-label="Position in the conversation"
        aria-valuetext={`${clock(time)} of ${clock(duration)}`}
        onChange={(event) => onSeek(Number(event.target.value))}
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
