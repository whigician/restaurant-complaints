import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { load, save } from '../lib/storage.ts';

/**
 * The slide number lives in the address (?slide=3), like the links on the existing site.
 * An embed may not have an address of its own: it can say where to start, and the lesson keeps count itself.
 */
export function useSlideRoute(count: number, startAt = 0) {
  const first = Math.min(startAt, count - 1);
  const [index, setIndex] = useState(() => readSlide(count) ?? first);

  useEffect(() => {
    const onPop = () => setIndex(readSlide(count) ?? first);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [count, first]);

  const go = useCallback(
    (next: number) => {
      const target = Math.min(Math.max(next, 0), count - 1);
      if (target === index) return;
      writeSlide(target);
      setIndex(target);
    },
    [count, index],
  );

  return [index, go] as const;
}

function readSlide(count: number): number | null {
  const value = Number(new URLSearchParams(window.location.search).get('slide'));
  return Number.isInteger(value) && value >= 1 && value <= count ? value - 1 : null;
}

function writeSlide(index: number) {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('slide', String(index + 1));
    window.history.pushState(null, '', url);
  } catch {
    // An embed without an address of its own.
  }
}

/** State that is remembered in this browser. */
export function useSaved<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => load(key, initial));
  useEffect(() => save(key, value), [key, value]);
  return [value, setValue] as const;
}

export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
  );
}

export function useFullscreen() {
  const active = useSyncExternalStore(
    (onChange) => {
      document.addEventListener('fullscreenchange', onChange);
      return () => document.removeEventListener('fullscreenchange', onChange);
    },
    () => document.fullscreenElement !== null,
  );
  const toggle = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen().catch(() => undefined);
  }, []);
  return { active, toggle, supported: document.fullscreenEnabled };
}

/** Left and right arrows turn the page, unless something on the slide uses them. */
export function useArrowKeys(onPrevious: () => void, onNext: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = event.target;
      if (target instanceof Element && target.closest('input, textarea, select, dialog, [data-own-arrows]')) return;
      if (event.key === 'ArrowLeft') onPrevious();
      if (event.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onPrevious, onNext]);
}
