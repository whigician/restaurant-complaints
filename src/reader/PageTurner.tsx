import {
  animate,
  AnimatePresence,
  cubicBezier,
  motion,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';
import { type ReactNode, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { SlideMeta } from '../content/types.ts';
import { Curtain } from '../motion/Entrance.tsx';
import { Cloth } from './Cloth.tsx';
import { seamAt, turnedAt, type Pull } from './clothShape.ts';
import { DrawingSheet } from './Drawing.tsx';
import { useKeepFocus } from './hooks.ts';
import css from './Reader.module.css';

const [x1, y1, x2, y2] = [0.52, 0.03, 0.24, 1] as const;

/** One turn of the page. */
const TURN = { duration: 0.95, ease: [x1, y1, x2, y2] } as const;

/** The same curve, mirrored: when the cloth gets somewhere, instead of where it is by then. */
const timeOf = cubicBezier(y1, x1, y2, x2);

/** Things on the new slide set off a little early, so they are on their way when they come into sight. */
const HEAD_START = 0.12;

interface PageTurnerProps {
  slide: SlideMeta;
  group: string;
  pull: Pull;
  children: ReactNode;
}

/** Shows one slide at a time. The next one is uncovered by a tablecloth, and gets the focus. */
export function PageTurner({ slide, group, pull, children }: PageTurnerProps) {
  const pages = useRef<HTMLDivElement>(null);
  const still = !!useReducedMotion();
  useKeepFocus(pages);

  // Move focus to the new slide's heading, so keyboard and screen reader users land on it.
  const first = useRef(true);
  const onArrive = useCallback(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // The slide that is leaving is inert, and still has its own title.
    const titles = pages.current?.querySelectorAll<HTMLElement>('[data-slide-title]') ?? [];
    const title = [...titles].find((item) => !item.closest('[inert]'));
    title?.closest('section')?.scrollTo({ top: 0 });
    title?.focus({ preventScroll: true });
  }, []);

  return (
    <div ref={pages} className={css.turner}>
      <AnimatePresence custom={pull}>
        <Page key={group} slide={slide} pull={pull} still={still}>
          <Suspense fallback={null}>
            {children}
            <Arrival key={slide.id} onArrive={onArrive} />
          </Suspense>
        </Page>
      </AnimatePresence>
    </div>
  );
}

/** Appears together with its slide, which may still have to load, and says so. */
function Arrival({ onArrive }: { onArrive: () => void }) {
  useEffect(() => {
    const frame = requestAnimationFrame(onArrive);
    return () => cancelAnimationFrame(frame);
  }, [onArrive]);
  return null;
}

interface PageProps {
  slide: SlideMeta;
  pull: Pull;
  still: boolean;
  children: ReactNode;
}

/** A slide, the cloth that uncovers it, and the part of it that is uncovered so far. */
function Page({ slide, pull, still, children }: PageProps) {
  const present = useIsPresent();
  // Each page keeps the pull it arrived with, so turning again halfway does not disturb it.
  const [arrival] = useState(pull);
  const arrives = arrival.width > 0 && !still;
  const [covered, setCovered] = useState(arrives);
  const turned = useMotionValue(arrives ? 0 : 1);

  useEffect(() => {
    if (!arrives) return;
    const turn = animate(turned, 1, { ...TURN, onComplete: () => setCovered(false) });
    return () => turn.stop();
  }, [arrives, turned]);

  const clipPath = useTransform(turned, (done) => {
    if (done >= 1) return 'none';
    const seam = seamAt(arrival, done).toFixed(1);
    return arrival.forward ? `inset(0 0 0 ${seam}px)` : `inset(0 ${seam}px 0 0)`;
  });

  return (
    <motion.div
      className={css.leaf}
      data-under={!present || undefined}
      variants={{
        // The old slide is dragged along a little.
        under: ({ forward, width }: Pull) => ({ x: (forward ? -0.09 : 0.09) * width, transition: TURN }),
      }}
      exit="under"
    >
      <motion.section
        className={css.page}
        data-tone={slide.tone}
        aria-label={slide.title}
        inert={!present}
        style={{ clipPath }}
      >
        <motion.div
          className={css.sheet}
          initial={arrives ? { x: (arrival.forward ? 0.13 : -0.13) * arrival.width } : false}
          animate={{ x: 0 }}
          transition={{ type: 'spring', stiffness: 95, damping: 19, delay: 0.12 }}
        >
          <Curtain
            passes={(x) => (arrives ? timeOf(turnedAt(arrival, x)) * TURN.duration - HEAD_START : 0.1 + 0.2 * x)}
          >
            {children}
          </Curtain>
          <DrawingSheet slide={slide.id} />
        </motion.div>
      </motion.section>
      {covered && <Cloth turned={turned} pull={arrival} tone={slide.tone} />}
    </motion.div>
  );
}
