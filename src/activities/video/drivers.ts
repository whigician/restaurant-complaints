import type { VideoClip } from '../../content/types.ts';
import { clipUrl } from '../../lib/clips.ts';
import { loadYouTube } from './youtubeApi.ts';

export type ClipStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'failed';

/**
 * Something that can play the lesson clip. All times are in clip seconds, so the
 * script and the questions do not care whether they follow a video or a recording.
 */
export interface ClipDriver {
  play: () => void;
  pause: () => void;
  /** Bring up the picture at this second, without playing on. */
  show: () => void;
  seek: (seconds: number) => void;
  setRate: (rate: number) => void;
  now: () => number;
  /** Whether there has been anything to see or hear yet. */
  started: () => boolean;
  destroy: () => void;
}

type OnStatus = (status: ClipStatus) => void;

/** The conversation as a recording, cut to the video's timing. */
export function createAudioDriver(clip: VideoClip, onStatus: OnStatus): ClipDriver {
  const audio = new Audio(clipUrl(clip.audio));
  audio.preload = 'auto';
  audio.addEventListener('playing', () => onStatus('playing'));
  audio.addEventListener('pause', () => !audio.ended && onStatus('paused'));
  audio.addEventListener('ended', () => onStatus('ended'));
  audio.addEventListener('error', () => onStatus('failed'));

  return {
    play: () => void audio.play().catch(() => onStatus('paused')),
    pause: () => audio.pause(),
    show: () => onStatus('paused'),
    seek: (seconds) => {
      audio.currentTime = seconds;
    },
    setRate: (rate) => {
      audio.playbackRate = rate;
    },
    now: () => audio.currentTime,
    started: () => true,
    destroy: () => {
      audio.pause();
      audio.removeAttribute('src');
    },
  };
}

/** Some phones only start a video from a tap inside YouTube's own player. */
const BLOCKED_AFTER_MS = 2500;

/** How often a video that was already playing may break off before the learner hears about it. */
const RECONNECTS = 2;

/** Nobody waits longer than this for it to come back. The cartoon can go on from the same second. */
const BACK_WITHIN_MS = 8000;

/** For a moment after a jump, YouTube still gives the old time. */
const JUMP_MS = 1500;

/** And a jump right after a pause can start it again. */
const RESTARTS_WITHIN_MS = 4000;

/** The original video, inside `host`. Nothing is requested from YouTube until this is created. */
export function createYouTubeDriver(clip: VideoClip, host: HTMLElement, onStatus: OnStatus): ClipDriver {
  let player: YT.Player | undefined;
  let ready = false;
  let gone = false;
  let blocked: ReturnType<typeof setTimeout> | undefined;
  let missing: ReturnType<typeof setTimeout> | undefined;
  let played = false;
  let reconnects = RECONNECTS;
  const wanted = { playing: false, showing: false, time: 0, rate: 1 };
  let jumpedAt = -Infinity;

  const clear = () => {
    clearTimeout(blocked);
    clearTimeout(missing);
    ready = false;
    player?.destroy();
    player = undefined;
    host.replaceChildren();
  };

  // YouTube sometimes gives up in the middle of a video. A new player at the same second usually goes on.
  const onError = () => {
    if (!played || reconnects === 0) {
      onStatus('failed');
      return;
    }
    reconnects--;
    played = false;
    clear();
    connect();
    missing = setTimeout(() => wanted.playing && onStatus('failed'), BACK_WITHIN_MS);
  };

  const connect = () => {
    onStatus('loading');
    loadYouTube()
      .then(create)
      .catch(() => !gone && onStatus('failed'));
  };

  const create = (youtube: typeof YT) => {
    if (gone) return;
    const mount = host.appendChild(document.createElement('div'));
    player = new youtube.Player(mount, {
      host: 'https://www.youtube-nocookie.com',
      videoId: clip.youtubeId,
      width: '100%',
      height: '100%',
      playerVars: {
        start: Math.floor(clip.start + wanted.time),
        controls: 0,
        disablekb: 1,
        fs: 0,
        playsinline: 1,
        rel: 0,
        origin: window.location.origin,
      },
      events: {
        onReady: () => {
          ready = true;
          player?.setPlaybackRate(wanted.rate);
          player?.seekTo(clip.start + wanted.time, true);
          if (wanted.playing || wanted.showing) {
            // YouTube has no picture until it plays, so to show one it plays for a moment, silently.
            if (wanted.showing) player?.mute();
            player?.playVideo();
            // "Paused" clears the loading message, so there is a player to tap.
            blocked = setTimeout(() => onStatus('paused'), BLOCKED_AFTER_MS);
          } else onStatus('paused');
        },
        onAutoplayBlocked: () => onStatus('paused'),
        onStateChange: ({ data }) => {
          if (data !== youtube.PlayerState.UNSTARTED) clearTimeout(blocked);
          if (data === youtube.PlayerState.PLAYING) {
            if (wanted.showing) {
              wanted.showing = false;
              played = true;
              jumpedAt = performance.now();
              player?.pauseVideo();
              player?.seekTo(clip.start + wanted.time, true);
              return;
            }
            if (!wanted.playing && performance.now() - jumpedAt < RESTARTS_WITHIN_MS) {
              player?.pauseVideo();
              return;
            }
            played = true;
            clearTimeout(missing);
            onStatus('playing');
          }
          if (data === youtube.PlayerState.PAUSED || data === youtube.PlayerState.CUED) onStatus('paused');
          if (data === youtube.PlayerState.ENDED) onStatus('ended');
        },
        onError,
      },
    });
  };

  connect();

  return {
    play: () => {
      wanted.playing = true;
      wanted.showing = false;
      if (!ready) return;
      player?.unMute();
      player?.playVideo();
    },
    pause: () => {
      wanted.playing = false;
      if (ready) player?.pauseVideo();
    },
    show: () => {
      wanted.showing = true;
    },
    seek: (seconds) => {
      wanted.time = seconds;
      jumpedAt = performance.now();
      if (ready) player?.seekTo(clip.start + seconds, true);
    },
    setRate: (rate) => {
      wanted.rate = rate;
      if (ready) player?.setPlaybackRate(rate);
    },
    now: () => {
      // Kept, so a new player knows where the last one stopped.
      if (ready && player) {
        const time = Math.max(0, player.getCurrentTime() - clip.start);
        const arrived = Math.abs(time - wanted.time) < 1 || performance.now() - jumpedAt > JUMP_MS;
        if (arrived) wanted.time = time;
      }
      return wanted.time;
    },
    started: () => played,
    destroy: () => {
      gone = true;
      clear();
    },
  };
}
