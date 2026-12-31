import type { VideoClip } from '../../content/types.ts';
import { clipUrl } from '../../lib/clips.ts';

export type ClipStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'failed';

/**
 * Something that can play the lesson clip. All times are in clip seconds, so the
 * script and the questions do not care whether they follow a video or a recording.
 */
export interface ClipDriver {
  play: () => void;
  pause: () => void;
  seek: (seconds: number) => void;
  setRate: (rate: number) => void;
  now: () => number;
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
    seek: (seconds) => {
      audio.currentTime = seconds;
    },
    setRate: (rate) => {
      audio.playbackRate = rate;
    },
    now: () => audio.currentTime,
    destroy: () => {
      audio.pause();
      audio.removeAttribute('src');
    },
  };
}

/** Some phones only start a video from a tap inside YouTube's own player. */
const BLOCKED_AFTER_MS = 2500;

let api: Promise<typeof YT> | undefined;

/** Loads YouTube's player API once, on first use. */
function loadYouTube(): Promise<typeof YT> {
  api ??= new Promise((resolve, reject) => {
    if (window.YT?.Player) {
      resolve(window.YT);
      return;
    }
    const fail = () => {
      api = undefined; // so "Try again" really does
      reject(new Error('YouTube could not be reached'));
    };
    const timer = setTimeout(fail, 9000);
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timer);
      resolve(window.YT);
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => {
      clearTimeout(timer);
      script.remove();
      fail();
    };
    document.head.append(script);
  });
  return api;
}

declare global {
  interface Window {
    YT: typeof YT;
    onYouTubeIframeAPIReady?: () => void;
  }
}

/** The original video, inside `host`. Nothing is requested from YouTube until this is created. */
export function createYouTubeDriver(clip: VideoClip, host: HTMLElement, onStatus: OnStatus): ClipDriver {
  let player: YT.Player | undefined;
  let ready = false;
  let gone = false;
  let blocked: ReturnType<typeof setTimeout> | undefined;
  const wanted = { playing: false, time: 0, rate: 1 };

  onStatus('loading');
  loadYouTube()
    .then((youtube) => {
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
            if (wanted.playing) {
              player?.playVideo();
              // "Paused" clears the loading message, so there is a player to tap.
              blocked = setTimeout(() => onStatus('paused'), BLOCKED_AFTER_MS);
            } else onStatus('paused');
          },
          onAutoplayBlocked: () => onStatus('paused'),
          onStateChange: ({ data }) => {
            if (data !== youtube.PlayerState.UNSTARTED) clearTimeout(blocked);
            if (data === youtube.PlayerState.PLAYING) onStatus('playing');
            if (data === youtube.PlayerState.PAUSED || data === youtube.PlayerState.CUED) onStatus('paused');
            if (data === youtube.PlayerState.ENDED) onStatus('ended');
          },
          onError: () => onStatus('failed'),
        },
      });
    })
    .catch(() => !gone && onStatus('failed'));

  return {
    play: () => {
      wanted.playing = true;
      if (ready) player?.playVideo();
    },
    pause: () => {
      wanted.playing = false;
      if (ready) player?.pauseVideo();
    },
    seek: (seconds) => {
      wanted.time = seconds;
      if (ready) player?.seekTo(clip.start + seconds, true);
    },
    setRate: (rate) => {
      wanted.rate = rate;
      if (ready) player?.setPlaybackRate(rate);
    },
    now: () => (ready && player ? Math.max(0, player.getCurrentTime() - clip.start) : wanted.time),
    destroy: () => {
      gone = true;
      clearTimeout(blocked);
      player?.destroy();
      host.replaceChildren();
    },
  };
}
