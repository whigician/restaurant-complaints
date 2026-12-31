import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import type { VideoClip } from '../../content/types.ts';
import { dialogueTimingOf, type Voice } from '../../lib/voice.ts';
import { createAudioDriver, createYouTubeDriver, type ClipDriver, type ClipStatus } from './drivers.ts';
import { lineAt } from './lineAt.ts';

/** The original on YouTube, or our own drawing of it over the recorded dialogue. */
export type ClipVersion = 'video' | 'cartoon';

export interface ClipControls {
  status: ClipStatus;
  /** Seconds from the start of the clip, about eight times a second. */
  time: number;
  duration: number;
  rate: number;
  /** Index of the line at this point, or -1 before the first play. */
  line: number;
  /** That line being spoken, word by word. Only for the recording: the actors in the video keep their own time. */
  voice: Voice | null;
  play: () => void;
  pause: () => void;
  seek: (seconds: number) => void;
  setRate: (rate: number) => void;
  /** Go straight to the end of the clip. */
  finish: () => void;
  /** Go on in the other version. */
  change: (version: ClipVersion) => void;
  /** Throw the player away, e.g. to try again after an error. */
  reset: () => void;
}

const POLL_MS = 120;

/**
 * Plays the clip through one of two drivers and keeps time for everything else.
 * `onPass` is called while playing with the stretch that has just been heard; return a
 * time to stop there (this is how questions interrupt the video).
 */
export function useClip(
  clip: VideoClip,
  version: ClipVersion,
  host: RefObject<HTMLElement | null>,
  onPass: (from: number, to: number) => number | undefined,
): ClipControls {
  const duration = clip.end - clip.start;
  const [status, setStatus] = useState<ClipStatus>('idle');
  const [time, setTime] = useState(0);
  const [rate, setRateState] = useState(1);
  const driver = useRef<ClipDriver | null>(null);
  const position = useRef(0);
  /** Set when a question stops the clip, so the clock stays exactly there until "play". */
  const holding = useRef(false);
  const passed = useRef(onPass);
  useEffect(() => {
    passed.current = onPass;
  });

  const move = useCallback((seconds: number) => {
    position.current = seconds;
    setTime(seconds);
  }, []);

  /** The clip has run out. A question may still be waiting on the very last second. */
  const conclude = useCallback(() => {
    const from = position.current;
    const stop = from < duration ? passed.current(from, duration) : undefined;
    move(duration);
    setStatus(stop === undefined ? 'ended' : 'paused');
  }, [duration, move]);

  const reset = useCallback(() => {
    driver.current?.destroy();
    driver.current = null;
    setStatus('idle');
  }, []);

  useEffect(() => reset, [reset]);

  const open = useCallback(
    (which = version): ClipDriver | null => {
      if (driver.current) return driver.current;
      const onStatus = (next: ClipStatus) => {
        if (next === 'ended') conclude();
        else setStatus((now) => (now === 'ended' && next === 'paused' ? now : next));
      };
      if (which === 'video' && !host.current) return null;
      driver.current =
        which === 'video' ? createYouTubeDriver(clip, host.current!, onStatus) : createAudioDriver(clip, onStatus);
      driver.current.seek(position.current);
      driver.current.setRate(rate);
      return driver.current;
    },
    [clip, conclude, host, rate, version],
  );

  const play = useCallback(() => {
    holding.current = false;
    if (position.current >= duration - 0.1) move(0);
    const player = open();
    player?.seek(position.current);
    player?.play();
  }, [duration, move, open]);

  /** The other version, at the same moment: what was playing plays on, what was paused shows its picture. */
  const change = useCallback(
    (next: ClipVersion) => {
      const goesOn = status === 'playing' || status === 'loading' || status === 'failed';
      reset();
      if (status === 'ended') move(0);
      const player = open(next);
      if (goesOn) player?.play();
      else if (next === 'video') player?.show();
    },
    [status, reset, move, open],
  );

  /** A video that has not started is only a black box. Put away, it leaves the drawing in its place. */
  const pause = useCallback(() => {
    if (driver.current && !driver.current.started()) reset();
    else driver.current?.pause();
  }, [reset]);

  const seek = useCallback(
    (seconds: number) => {
      const target = Math.min(Math.max(seconds, 0), duration);
      driver.current?.seek(target);
      move(target);
      setStatus((now) => (now === 'ended' ? 'paused' : now));
    },
    [duration, move],
  );

  const finish = useCallback(() => {
    driver.current?.pause();
    move(duration);
    setStatus('ended');
  }, [duration, move]);

  const setRate = useCallback((next: number) => {
    setRateState(next);
    driver.current?.setRate(next);
  }, []);

  useEffect(() => {
    if (status !== 'playing') return;
    const timer = setInterval(() => {
      const player = driver.current;
      if (!player || holding.current) return;
      const from = position.current;
      const now = player.now();
      if (now >= duration) {
        player.pause();
        conclude();
        return;
      }
      // A jump is the learner (or the player) seeking, not time passing.
      const stop = now > from && now - from < 1.5 ? passed.current(from, now) : undefined;
      move(stop ?? now);
      if (stop !== undefined) {
        holding.current = true;
        player.pause();
      }
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [status, duration, conclude, move]);

  const line = status === 'idle' && time === 0 ? -1 : lineAt(clip.lines, time);
  const { id, at } = clip.lines[line] ?? { id: '', at: 0 };
  const heard = version === 'cartoon' && status === 'playing';
  const voice = useMemo<Voice | null>(() => {
    const timing = heard && dialogueTimingOf(id);
    return timing ? { id, timing, now: () => (driver.current?.now() ?? 0) - at } : null;
  }, [heard, id, at]);

  return { status, time, duration, rate, line, voice, play, pause, seek, setRate, finish, change, reset };
}
