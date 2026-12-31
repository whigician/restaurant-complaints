import { Clapperboard, LoaderCircle, Play, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ComponentType, ReactNode, RefObject } from 'react';
import type { Voice as Speaker } from '../../content/types.ts';
import type { Voice } from '../../lib/voice.ts';
import { settle } from '../../motion/springs.ts';
import { Button } from '../../ui/Button.tsx';
import { Controls, type ControlsProps } from './Controls.tsx';
import css from './Player.module.css';

export interface PictureProps {
  time: number;
  /** Who is speaking, and the line itself for the lips. */
  speaker: Speaker | null;
  voice: Voice | null;
  /** A play button is about to cover the middle. */
  waiting: boolean;
}

interface PlayerProps extends ControlsProps {
  host: RefObject<HTMLDivElement | null>;
  /** Stands in for the video before it plays, and is the cartoon version. */
  Picture: ComponentType<PictureProps>;
  /** Shown in place of the picture when the clip is over. */
  ending: ReactNode;
}

/** The screen (the video, or the drawing in its place) with our own controls under it. */
export function Player({ host, Picture, ending, ...bar }: PlayerProps) {
  const { clip, controls, version, onVersion, asking } = bar;
  const { status, time, line, voice, play, reset } = controls;
  const playing = status === 'playing';
  const embedded = version === 'video' && status !== 'idle' && status !== 'ended' && status !== 'failed';
  // While a question is open the ticket is what matters, so the big button stays away.
  const waiting = !asking && (status === 'idle' || (version === 'cartoon' && status === 'paused'));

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

          {status === 'failed' && <Failed onCartoon={() => onVersion('cartoon')} onRetry={reset} />}
        </div>

        <Controls {...bar} />
      </div>
    </div>
  );
}

function Failed({ onCartoon, onRetry }: { onCartoon: () => void; onRetry: () => void }) {
  return (
    <div className={css.over} role="alert">
      <h3>The video cannot play here</h3>
      <p>Some schools and networks block YouTube. The cartoon has the same conversation and the same questions.</p>
      <div>
        <Button look="primary" icon={<Clapperboard aria-hidden="true" />} onClick={onCartoon}>
          Watch the cartoon
        </Button>
        <Button icon={<RotateCcw aria-hidden="true" />} onClick={onRetry}>
          Try the video again
        </Button>
      </div>
    </div>
  );
}
