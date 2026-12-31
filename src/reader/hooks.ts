import { useCallback, useEffect, useState, useSyncExternalStore, type RefObject } from 'react';
import { load, save } from '../lib/storage.ts';

/**
 * The slide number lives in the address (?slide=3), like the links on the existing site.
 * An embed may not have an address of its own: it can say where to start, and the lesson keeps count itself.
 * `onTurn` hears about every change before it happens, also when the browser's Back button makes it.
 */
export function useSlideRoute(count: number, startAt: number, onTurn: (from: number, to: number) => void) {
  const first = Math.min(startAt, count - 1);
  const [index, setIndex] = useState(() => readSlide(count) ?? first);

  const show = useCallback(
    (target: number) => {
      onTurn(index, target);
      setIndex(target);
    },
    [index, onTurn],
  );

  useEffect(() => {
    const onPop = () => {
      const target = readSlide(count) ?? first;
      if (target !== index) show(target);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [count, first, index, show]);

  const go = useCallback(
    (next: number) => {
      const target = Math.min(Math.max(next, 0), count - 1);
      if (target === index) return;
      writeSlide(target);
      show(target);
    },
    [count, index, show],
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

/**
 * Many buttons here leave once they are pressed ("Show answer", "Next order"). Keyboard focus would leave with them
 * and start again at the top of the page. This puts it on the nearest place marked with `data-focus` instead.
 */
export function useKeepFocus(area: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = area.current;
    if (!root) return;
    /** What surrounds the focused element, from the inside out. Remembered, because a removed element has no parents. */
    let around: Element[] = [];

    const onFocus = ({ target }: FocusEvent) => {
      around = [];
      if (!(target instanceof Element) || !root.contains(target)) return;
      for (let at = target.parentElement; at && at !== root.parentElement; at = at.parentElement) around.push(at);
    };
    // Pressing an empty spot lets go of focus on purpose.
    const onPress = ({ target }: PointerEvent) => {
      if (target instanceof Element && !target.closest('button, a, input')) around = [];
    };
    const onChange = () => {
      const active = document.activeElement;
      if (active && active !== document.body && !active.matches(':disabled') && !active.closest('[inert]')) return;
      for (const place of around) {
        if (!place.isConnected) continue;
        for (const mark of place.querySelectorAll<HTMLElement>('[data-focus]')) {
          if (mark.closest('[inert]')) continue;
          mark.focus({ preventScroll: true });
          if (document.activeElement === mark) return;
        }
      }
    };

    const observer = new MutationObserver(onChange);
    observer.observe(root, { subtree: true, childList: true, attributeFilter: ['disabled', 'inert'] });
    document.addEventListener('focusin', onFocus);
    document.addEventListener('pointerdown', onPress, true);
    return () => {
      observer.disconnect();
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('pointerdown', onPress, true);
    };
  }, [area]);
}
