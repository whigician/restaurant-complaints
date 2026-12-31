import { beforeEach, describe, expect, it, vi } from 'vitest';
import { lesson } from '../../content/lesson.ts';
import { createYouTubeDriver, type ClipStatus } from './drivers.ts';

/** Stands in for YouTube: remembers every player and lets the test play its part. */
function fakeYouTube() {
  type Spy = ReturnType<typeof vi.fn>;
  const players: { events: YT.Events; seekTo: Spy; pauseVideo: Spy; at: number }[] = [];
  class Player {
    at = 0;
    seekTo = vi.fn();
    events: YT.Events;
    playVideo = vi.fn();
    pauseVideo = vi.fn();
    mute = vi.fn();
    unMute = vi.fn();
    setPlaybackRate = vi.fn();
    destroy = vi.fn();
    getCurrentTime = () => this.at;
    constructor(_mount: HTMLElement, options: YT.PlayerOptions) {
      this.events = options.events!;
      players.push(this);
    }
  }
  const PlayerState = { UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 };
  vi.stubGlobal('YT', { Player, PlayerState });
  const say = (index: number, event: 'onReady' | 'onError' | 'onStateChange', data?: number) =>
    (players[index]!.events[event] as (event: { data?: number }) => void)({ data });
  return { players, say };
}

const { video: clip } = lesson;
// The driver loads YouTube once and keeps it, so both tests share this one.
const { players, say } = fakeYouTube();
beforeEach(() => void players.splice(0));

describe('the YouTube driver', () => {
  it('goes on at the same second when the video breaks off, and gives up when that keeps happening', async () => {
    const heard: ClipStatus[] = [];
    const driver = createYouTubeDriver(clip, document.createElement('div'), (status) => heard.push(status));
    driver.play();

    for (const attempt of [0, 1, 2]) {
      await vi.waitFor(() => expect(players).toHaveLength(attempt + 1));
      say(attempt, 'onReady');
      say(attempt, 'onStateChange', 1);
      players[attempt]!.at = clip.start + 30 + attempt;
      driver.now();
      say(attempt, 'onError', 5);
      if (attempt < 2) expect(heard).not.toContain('failed');
    }
    expect(players[1]!.seekTo).toHaveBeenCalledWith(clip.start + 30, true);
    expect(players[2]!.seekTo).toHaveBeenCalledWith(clip.start + 31, true);
    expect(heard.at(-1)).toBe('failed');
  });

  it('does not keep the learner waiting when the video does not come back', async () => {
    const heard: ClipStatus[] = [];
    createYouTubeDriver(clip, document.createElement('div'), (status) => heard.push(status)).play();
    await vi.waitFor(() => expect(players).toHaveLength(1));
    say(0, 'onReady');
    say(0, 'onStateChange', 1);
    vi.useFakeTimers();
    say(0, 'onError', 5);
    vi.advanceTimersByTime(7900);
    expect(heard.at(-1)).toBe('loading');
    vi.advanceTimersByTime(200);
    expect(heard.at(-1)).toBe('failed');
    vi.useRealTimers();
  });

  it('gives the new time after a jump, even while YouTube still gives the old one', async () => {
    const driver = createYouTubeDriver(clip, document.createElement('div'), () => {});
    driver.play();
    await vi.waitFor(() => expect(players).toHaveLength(1));
    expect(driver.started()).toBe(false);
    say(0, 'onReady');
    say(0, 'onStateChange', 1);
    expect(driver.started()).toBe(true);

    players[0]!.at = clip.start + 3;
    driver.seek(17);
    expect(driver.now()).toBe(17);
    players[0]!.at = clip.start + 17.2;
    expect(driver.now()).toBeCloseTo(17.2);
  });

  it('stays paused when a jump makes YouTube start again by itself', async () => {
    const heard: ClipStatus[] = [];
    const driver = createYouTubeDriver(clip, document.createElement('div'), (status) => heard.push(status));
    driver.play();
    await vi.waitFor(() => expect(players).toHaveLength(1));
    say(0, 'onReady');
    say(0, 'onStateChange', 1);

    driver.pause();
    driver.seek(17);
    say(0, 'onStateChange', 2);
    say(0, 'onStateChange', 1);
    expect(players[0]!.pauseVideo).toHaveBeenCalledTimes(2);
    expect(heard.at(-1)).toBe('paused');
  });

  it('can bring up a picture without playing on', async () => {
    const heard: ClipStatus[] = [];
    const driver = createYouTubeDriver(clip, document.createElement('div'), (status) => heard.push(status));
    driver.seek(20);
    driver.show();
    await vi.waitFor(() => expect(players).toHaveLength(1));
    say(0, 'onReady');
    say(0, 'onStateChange', 1);
    say(0, 'onStateChange', 2);
    expect(players[0]!.pauseVideo).toHaveBeenCalled();
    expect(players[0]!.seekTo).toHaveBeenLastCalledWith(clip.start + 20, true);
    expect(heard).toEqual(['loading', 'paused']);
    expect(driver.now()).toBe(20);
  });

  it('says so at once when the video never starts', async () => {
    const heard: ClipStatus[] = [];
    createYouTubeDriver(clip, document.createElement('div'), (status) => heard.push(status)).play();
    await vi.waitFor(() => expect(players).toHaveLength(1));
    say(0, 'onError', 150);
    expect(heard).toEqual(['loading', 'failed']);
  });
});
