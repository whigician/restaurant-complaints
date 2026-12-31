import { createContext, use, useCallback, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { load, save } from './storage.ts';

/** What a learner has done in one activity. Kept outside the slides, so leaving one never loses work. */
interface Attempt {
  solved: string[];
  /** Solved with "Show answer": finished, but not counted as correct. */
  shown: string[];
  mistakes: number;
  seconds: number;
}

type Attempts = Record<string, Attempt>;

type Action =
  | { type: 'solve'; activity: string; item: string; shown?: boolean }
  | { type: 'miss'; activity: string }
  | { type: 'tick'; activity: string }
  | { type: 'restart'; activity: string }
  | { type: 'restart-all' };

const EMPTY: Attempt = { solved: [], shown: [], mistakes: 0, seconds: 0 };
const KEY = 'restaurant-complaints/progress/v1';

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const listOf = (value: unknown) =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
const countOf = (value: unknown) => (typeof value === 'number' && value > 0 ? value : 0);

/** Work saved in the browser can be damaged. What cannot be read counts as not done, and the lesson still opens. */
export function restore(saved: unknown): Attempts {
  if (!isObject(saved)) return {};
  return Object.fromEntries(
    Object.entries(saved)
      .filter((entry): entry is [string, Record<string, unknown>] => isObject(entry[1]))
      .map(([id, { solved, shown, mistakes, seconds }]) => [
        id,
        { solved: listOf(solved), shown: listOf(shown), mistakes: countOf(mistakes), seconds: countOf(seconds) },
      ]),
  );
}

export function reduce(state: Attempts, action: Action): Attempts {
  if (action.type === 'restart-all') return {};
  const attempt = state[action.activity] ?? EMPTY;
  const update = (change: Partial<Attempt>) => ({ ...state, [action.activity]: { ...attempt, ...change } });

  switch (action.type) {
    case 'solve':
      if (attempt.solved.includes(action.item)) return state;
      return update({
        solved: [...attempt.solved, action.item],
        shown: action.shown ? [...attempt.shown, action.item] : attempt.shown,
      });
    case 'miss':
      return update({ mistakes: attempt.mistakes + 1 });
    case 'tick':
      return update({ seconds: attempt.seconds + 1 });
    case 'restart':
      return update(EMPTY);
  }
}

interface Progress {
  attempts: Attempts;
  dispatch: (action: Action) => void;
}

const ProgressContext = createContext<Progress | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [attempts, dispatch] = useReducer(reduce, undefined, () => restore(load<unknown>(KEY, {})));
  useEffect(() => save(KEY, attempts), [attempts]);
  const value = useMemo(() => ({ attempts, dispatch }), [attempts]);
  return <ProgressContext value={value}>{children}</ProgressContext>;
}

export function useProgress(): Progress {
  const progress = use(ProgressContext);
  if (!progress) throw new Error('useProgress must be used inside <ProgressProvider>');
  return progress;
}

export interface Activity {
  solved: ReadonlySet<string>;
  total: number;
  correct: number;
  mistakes: number;
  seconds: number;
  started: boolean;
  done: boolean;
  solve: (item: string, shown?: boolean) => void;
  miss: () => void;
  restart: () => void;
}

/** Progress for one activity. `timed` keeps the clock running from the first try to the last item. */
export function useActivity(id: string, items: readonly string[], timed = true): Activity {
  const { attempts, dispatch } = useProgress();
  const attempt = attempts[id] ?? EMPTY;

  const solved = useMemo(() => new Set(attempt.solved.filter((item) => items.includes(item))), [attempt.solved, items]);
  const done = solved.size === items.length;
  const started = solved.size > 0 || attempt.mistakes > 0;

  useEffect(() => {
    if (!timed || !started || done) return;
    const timer = setInterval(() => dispatch({ type: 'tick', activity: id }), 1000);
    return () => clearInterval(timer);
  }, [timed, started, done, dispatch, id]);

  const solve = useCallback(
    (item: string, shown = false) => dispatch({ type: 'solve', activity: id, item, shown }),
    [dispatch, id],
  );
  const miss = useCallback(() => dispatch({ type: 'miss', activity: id }), [dispatch, id]);
  const restart = useCallback(() => dispatch({ type: 'restart', activity: id }), [dispatch, id]);

  return {
    solved,
    total: items.length,
    correct: solved.size - attempt.shown.length,
    mistakes: attempt.mistakes,
    seconds: attempt.seconds,
    started,
    done,
    solve,
    miss,
    restart,
  };
}

/** An activity on a slide, and how many items it has. */
export interface ActivitySize {
  id: string;
  total: number;
}

export function slideProgress(attempts: Attempts, activities: readonly ActivitySize[]) {
  const total = activities.reduce((sum, activity) => sum + activity.total, 0);
  const solved = activities.reduce(
    (sum, { id, total: max }) => sum + Math.min(attempts[id]?.solved.length ?? 0, max),
    0,
  );
  return { solved, total, done: total > 0 && solved === total };
}
