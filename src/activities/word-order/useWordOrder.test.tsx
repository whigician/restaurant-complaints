import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { Line } from '../../content/types.ts';
import { SpeechProvider } from '../../lib/Speech.tsx';
import { useWordOrder } from './useWordOrder.ts';

vi.mock('../../lib/sounds.ts');

const sentence: Line = { id: 'cold', voice: 'customer', text: 'My soup is cold.' };

function start() {
  const events = { onSolve: vi.fn(), onMiss: vi.fn(), onOrder: vi.fn() };
  const { result } = renderHook(() => useWordOrder(sentence, false, { current: null }, events), {
    wrapper: SpeechProvider,
  });
  const onRail = () => result.current.order.map((index) => result.current.words[index]);
  return { result, events, onRail };
}

it('counts a mistake and says how many words are right', () => {
  const { result, events } = start();
  act(() => result.current.check());
  expect(events.onMiss).toHaveBeenCalledOnce();
  expect(events.onSolve).not.toHaveBeenCalled();
  expect(result.current.notice?.kind).toBe('bad');
});

it('is solved with hints alone, one word at a time', () => {
  const { result, events, onRail } = start();
  act(() => result.current.hint());
  expect(onRail()[0]).toBe('My');
  for (let word = 1; word < 4; word++) act(() => result.current.hint());
  expect(onRail()).toEqual(['My', 'soup', 'is', 'cold.']);
  act(() => result.current.check());
  expect(events.onSolve).toHaveBeenCalledExactlyOnceWith(false);
});

it('moves a word with two presses, and stays inside the rail with the arrows', () => {
  const { result, onRail } = start();
  const [first, ...others] = onRail();
  act(() => result.current.press(0));
  act(() => result.current.press(3));
  expect(onRail()).toEqual([...others, first]);
  act(() => result.current.step(3, 1));
  expect(onRail()).toEqual([...others, first]);
});

it('shows the answer without counting it as solved alone', () => {
  const { result, events, onRail } = start();
  act(() => result.current.show());
  expect(onRail()).toEqual(['My', 'soup', 'is', 'cold.']);
  expect(events.onSolve).toHaveBeenCalledExactlyOnceWith(true);
});
