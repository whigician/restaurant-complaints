import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { MotionGlobalConfig } from 'motion/react';
import { afterEach, vi } from 'vitest';

// Things arrive at once in tests.
MotionGlobalConfig.skipAnimations = true;

// What jsdom does not have. Media never really plays in tests.
vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
Element.prototype.scrollTo = () => undefined as never;
Element.prototype.scrollIntoView = () => undefined as never;
window.matchMedia = (query: string) =>
  ({
    // Tests see a wide screen with reduced motion, so slides change at once.
    matches: query.includes('min-width') || query.includes('reduced-motion'),
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }) as unknown as MediaQueryList;

afterEach(() => {
  cleanup();
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});
