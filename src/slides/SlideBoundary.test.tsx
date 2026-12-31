import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { SlideBoundary } from './SlideBoundary.tsx';

afterEach(() => vi.restoreAllMocks());

it('shows a way back when a slide cannot be downloaded, and says when there is still no connection', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
  const Broken = () => {
    throw new Error('Failed to fetch dynamically imported module');
  };
  render(
    <SlideBoundary>
      <Broken />
    </SlideBoundary>,
  );
  expect(screen.getByRole('heading', { name: 'This slide did not arrive' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText(/still no connection/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Try again' })).toBeEnabled();
});
