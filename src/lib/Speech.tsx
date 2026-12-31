import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Line } from '../content/types.ts';
import { clipUrl } from './clips.ts';
import { timingOf, type Voice } from './voice.ts';

interface Speech {
  /** Id of the line being spoken, if any. */
  speaking: string | null;
  /** The same line with its timing and a clock. Null when nobody speaks, or when the browser's own voice does. */
  voice: Voice | null;
  /** Speak one line, or several in a row. Speaking anything new stops what was playing. */
  speak: (lines: Line | readonly Line[], onDone?: () => void) => void;
  stop: () => void;
}

const SpeechContext = createContext<Speech | null>(null);

/** One voice at a time, for the whole lesson. */
export function SpeechProvider({ children }: { children: ReactNode }) {
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [voice, setVoice] = useState<Voice | null>(null);
  const player = useRef<HTMLAudioElement | null>(null);
  /** Goes up on every request, so callbacks from an older one know to give up. */
  const request = useRef(0);

  const stop = useCallback(() => {
    request.current++;
    player.current?.pause();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    setSpeaking(null);
    setVoice(null);
  }, []);

  const speak = useCallback(
    (input: Line | readonly Line[], onDone?: () => void) => {
      stop();
      const queue = 'id' in input ? [input] : [...input];
      const id = request.current;
      const audio = (player.current ??= new Audio());

      const next = () => {
        if (request.current !== id) return;
        const line = queue.shift();
        const timing = line && timingOf(line.id);
        setSpeaking(line?.id ?? null);
        setVoice(timing ? { id: line.id, timing, now: () => audio.currentTime } : null);
        if (!line) {
          onDone?.();
          return;
        }
        audio.onended = next;
        audio.onerror = () => {
          if (request.current !== id) return;
          setVoice(null);
          sayWithBrowser(line.say ?? line.text, next);
        };
        audio.src = clipUrl(line.id);
        audio.play().catch((error: unknown) => {
          // Blocked autoplay ends the request; a missing file is handled by onerror.
          if (request.current === id && error instanceof DOMException && error.name === 'NotAllowedError') stop();
        });
      };
      next();
    },
    [stop],
  );

  useEffect(() => stop, [stop]);

  const value = useMemo(() => ({ speaking, voice, speak, stop }), [speaking, voice, speak, stop]);
  return <SpeechContext value={value}>{children}</SpeechContext>;
}

/** Fallback when a clip cannot load: the browser's own English voice. */
function sayWithBrowser(text: string, onDone: () => void) {
  if (!('speechSynthesis' in window)) {
    onDone();
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 0.9;
  utterance.onend = onDone;
  utterance.onerror = onDone;
  speechSynthesis.speak(utterance);
}

export function useSpeech(): Speech {
  const speech = use(SpeechContext);
  if (!speech) throw new Error('useSpeech must be used inside <SpeechProvider>');
  return speech;
}
