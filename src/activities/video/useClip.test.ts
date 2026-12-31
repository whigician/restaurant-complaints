import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lesson } from '../../content/lesson.ts';
import type { ClipDriver, ClipStatus } from './drivers.ts';
import { useClip, type ClipVersion } from './useClip.ts';

/** A player whose clock the test moves by hand. */
const fake = vi.hoisted(() => ({
  now: 0,
  report: undefined as unknown as (status: ClipStatus) => void,
  asked: [] as string[],
}));

vi.mock('./drivers.ts', () => {
  const create =
    (name: string) =>
    (onStatus: (status: ClipStatus) => void): ClipDriver => {
      fake.report = onStatus;
      return {
        play: () => {
          fake.asked.push(`${name} plays at ${fake.now}`);
          onStatus('playing');
        },
        pause: () => onStatus('paused'),
        show: () => {
          fake.asked.push(`${name} shows ${fake.now}`);
          onStatus('paused');
        },
        seek: (seconds) => {
          fake.now = seconds;
        },
        setRate: () => undefined,
        now: () => fake.now,
        started: () => true,
        destroy: () => undefined,
      };
    };
  return {
    createAudioDriver: (_: unknown, onStatus: (status: ClipStatus) => void) => create('cartoon')(onStatus),
    createYouTubeDriver: (_: unknown, _host: unknown, onStatus: (status: ClipStatus) => void) =>
      create('video')(onStatus),
  };
});

const clip = lesson.video;
const host = { current: document.createElement('div') };

function setup(onPass = vi.fn<(from: number, to: number) => number | undefined>()) {
  const view = renderHook(() => useClip(clip, 'cartoon', host, onPass));
  const pass = (seconds: number) =>
    act(() => {
      for (let left = seconds; left > 0; left -= 0.5) {
        fake.now += Math.min(left, 0.5);
        vi.advanceTimersByTime(130);
      }
    });
  return { view, pass, onPass };
}

beforeEach(() => {
  vi.useFakeTimers();
  fake.now = 0;
  fake.asked = [];
});
afterEach(() => vi.useRealTimers());

describe('the clip', () => {
  it('stops exactly where a question asks it to', () => {
    const { view, pass } = setup(vi.fn((from: number, to: number) => (from < 11 && to >= 11 ? 11 : undefined)));
    act(() => view.result.current.play());
    pass(11.4);
    expect(view.result.current.status).toBe('paused');
    expect(view.result.current.time).toBe(11);
  });

  it('does not ask about parts that were skipped', () => {
    const { view, pass, onPass } = setup();
    act(() => view.result.current.play());
    act(() => view.result.current.seek(30));
    pass(1);
    expect(onPass.mock.calls.every(([from]) => from >= 30)).toBe(true);
  });

  it('still asks a question that waits on the very last second', () => {
    // A recording reports "ended" before its clock is seen to reach the end.
    const end = clip.end - clip.start;
    const { view } = setup(vi.fn((_: number, to: number) => (to >= end ? end : undefined)));
    act(() => view.result.current.play());
    act(() => fake.report('ended'));
    expect(view.result.current.status).toBe('paused');
    expect(view.result.current.time).toBe(end);
  });

  it('starts over when it is played again after the end', () => {
    const { view } = setup();
    act(() => view.result.current.finish());
    expect(view.result.current.status).toBe('ended');
    act(() => view.result.current.play());
    expect(view.result.current.time).toBe(0);
  });

  it('keeps its place in the other version, playing or paused', () => {
    const { result, rerender } = renderHook(
      ({ version }: { version: ClipVersion }) => useClip(clip, version, host, () => undefined),
      { initialProps: { version: 'cartoon' } },
    );
    const swap = (version: ClipVersion) => {
      act(() => result.current.change(version));
      rerender({ version });
    };
    expect(fake.asked).toEqual([]);

    act(() => result.current.seek(20));
    swap('video');
    expect(fake.asked).toEqual(['video shows 20']);
    expect(result.current.status).toBe('paused');

    act(() => result.current.play());
    swap('cartoon');
    expect(fake.asked.at(-1)).toBe('cartoon plays at 20');
    swap('video');
    expect(fake.asked.at(-1)).toBe('video plays at 20');
  });
});
