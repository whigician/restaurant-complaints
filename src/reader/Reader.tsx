import {
  animate,
  AnimatePresence,
  cubicBezier,
  motion,
  MotionConfig,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';
import {
  type ComponentType,
  type ReactNode,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { flushSync } from 'react-dom';
import type { Lesson, SlideId, SlideMeta } from '../content/types.ts';
import { slideProgress, useProgress } from '../lib/Progress.tsx';
import { setMuted, swish } from '../lib/sounds.ts';
import { useSpeech } from '../lib/Speech.tsx';
import { Curtain } from '../motion/Entrance.tsx';
import { Cloth } from './Cloth.tsx';
import { seamAt, turnedAt, type Pull } from './clothShape.ts';
import { DrawingSheet, DrawingTools } from './Drawing.tsx';
import { useDrawing } from './useDrawing.ts';
import { useArrowKeys, useFullscreen, useMedia, useSaved, useSlideRoute } from './hooks.ts';
import css from './Reader.module.css';
import { SlideDrawer, SlideRail } from './SlideRail.tsx';
import { Pager, TopBar } from './TopBar.tsx';

export interface SlideProps {
  meta: SlideMeta;
  onNext: () => void;
  onGo: (id: SlideId) => void;
}

export interface EndingProps {
  open: boolean;
  onClose: () => void;
  onGo: (index: number) => void;
}

interface ReaderProps {
  lesson: Lesson;
  /** The activities on each slide, for the progress shown in the rail. */
  activities: Record<SlideId, { id: string; total: number }[]>;
  Slide: ComponentType<SlideProps>;
  /** Slides that return the same key keep their state between them (the video plays on into the quiz). */
  groupOf?: (id: SlideId) => string;
  /** Shown over the lesson after the last slide. */
  Ending: ComponentType<EndingProps>;
  /** The slide to open with when the address does not name one. One past the last slide opens the ending. */
  startAt?: number;
}

/** The frame around any lesson: bar, slide rail, paging, tools. It knows nothing about restaurants. */
export function Reader({ lesson, activities, Slide, Ending, groupOf = (id) => id, startAt = 0 }: ReaderProps) {
  const { slides } = lesson;
  const [index, setIndex] = useSlideRoute(slides.length, startAt);
  const slide = slides[index]!;

  const { attempts } = useProgress();
  const states = slides.map(({ id }) => slideProgress(attempts, activities[id]));

  const { stop } = useSpeech();
  const drawing = useDrawing();
  const fullscreen = useFullscreen();
  const roomy = useMedia('(min-width: 1100px)');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [finished, setFinished] = useState(startAt >= slides.length);
  const [narrow, setNarrow] = useSaved('reader/narrow-rail', false);
  const [theme, setTheme] = useSaved<'light' | 'dark'>('reader/theme', 'light');
  const [muted, setMutedState] = useSaved('reader/muted', false);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset['theme'] = theme;
    // Phones tint their own bar to match ours.
    const bar = getComputedStyle(root).getPropertyValue('--card');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bar);
  }, [theme]);
  useEffect(() => setMuted(muted), [muted]);

  const stage = useRef<HTMLElement>(null);
  const press = useLastPress();
  const [pull, setPull] = useState<Pull>({ forward: true, y: 0, width: 0, height: 0 });

  const go = useCallback(
    (next: number) => {
      if (next < 0 || next >= slides.length || next === index) return;
      stop();
      if (stage.current) setPull(pullFrom(stage.current, press.current, next > index));
      // Slides of one group share a page, so there is no cloth to pull.
      if (groupOf(slides[next]!.id) !== groupOf(slides[index]!.id)) swish();
      setIndex(next);
    },
    [groupOf, index, press, setIndex, slides, stop],
  );
  const onPrevious = useCallback(() => go(index - 1), [go, index]);
  const onNext = useCallback(() => {
    if (index === slides.length - 1) setFinished(true);
    else go(index + 1);
  }, [go, index, slides.length]);
  const onGo = useCallback((id: SlideId) => go(slides.findIndex((item) => item.id === id)), [go, slides]);
  useArrowKeys(onPrevious, onNext);

  const paging = { index, count: slides.length, onPrevious, onNext };
  const rail = { slides, states, index, onPick: go };
  const isNarrow = narrow || fullscreen.active;

  return (
    <MotionConfig reducedMotion="user">
      <div className={css.reader}>
        <TopBar
          lesson={lesson}
          slide={slide}
          paging={paging}
          onSlides={() => setDrawerOpen(true)}
          settings={{
            drawing: drawing.active,
            onDrawing: () => drawing.setActive(!drawing.active),
            dark: theme === 'dark',
            onDark: ({ currentTarget }) =>
              switchLights(currentTarget, () => setTheme(theme === 'dark' ? 'light' : 'dark')),
            muted,
            onMuted: () => setMutedState(!muted),
            fullscreen,
          }}
        />

        <main ref={stage} className={css.stage} data-beside-rail={roomy || undefined}>
          <h1 className="visually-hidden">
            {lesson.title}: {lesson.level} English lesson
          </h1>
          <Turner slide={slide} index={index} group={groupOf(slide.id)} pull={pull}>
            <Suspense fallback={null}>
              <Slide meta={slide} onNext={onNext} onGo={onGo} />
            </Suspense>
          </Turner>
          <DrawingTools slide={slide.id} />
        </main>

        {roomy ? (
          <SlideRail {...rail} narrow={isNarrow} onNarrow={setNarrow} />
        ) : (
          <SlideDrawer {...rail} open={drawerOpen} onClose={() => setDrawerOpen(false)} />
        )}

        <div className={css.dock}>
          <Pager {...paging} />
        </div>
        <Ending open={finished} onClose={() => setFinished(false)} onGo={go} />
      </div>
    </MotionConfig>
  );
}

/** The other theme spreads from the switch, like light from a lamp. Without support it simply changes. */
function switchLights(from: HTMLElement, change: () => void) {
  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    change();
    return;
  }
  const { left, top, width, height } = from.getBoundingClientRect();
  const [x, y] = [left + width / 2, top + height / 2];
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  void document
    .startViewTransition(() => flushSync(change))
    .ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(0.5, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    })
    .catch(() => undefined);
}

interface Press {
  x: number;
  y: number;
  at: number;
}

/** Where and when the learner last pressed. */
function useLastPress() {
  const press = useRef<Press>({ x: 0, y: 0, at: -Infinity });
  useEffect(() => {
    const remember = (event: PointerEvent) => {
      press.current = { x: event.clientX, y: event.clientY, at: performance.now() };
    };
    window.addEventListener('pointerdown', remember, true);
    return () => window.removeEventListener('pointerdown', remember, true);
  }, []);
  return press;
}

/** The cloth is pulled from where the learner just pressed, or from the middle when a key was used. */
function pullFrom(stage: HTMLElement, press: Press, forward: boolean): Pull {
  const { top, width, height } = stage.getBoundingClientRect();
  const fresh = performance.now() - press.at < 900;
  const y = fresh ? Math.min(Math.max(press.y - top, height * 0.12), height * 0.88) : height / 2;
  return { forward, y, width, height };
}

const [x1, y1, x2, y2] = [0.52, 0.03, 0.24, 1] as const;

/** One turn of the page. */
const TURN = { duration: 0.95, ease: [x1, y1, x2, y2] } as const;

/** The same curve, mirrored: when the cloth gets somewhere, instead of where it is by then. */
const timeOf = cubicBezier(y1, x1, y2, x2);

/** Things on the new slide set off a little early, so they are on their way when they come into sight. */
const HEAD_START = 0.12;

interface TurnerProps {
  slide: SlideMeta;
  index: number;
  group: string;
  pull: Pull;
  children: ReactNode;
}

function Turner({ slide, index, group, pull, children }: TurnerProps) {
  const pages = useRef<HTMLDivElement>(null);
  const still = !!useReducedMotion();

  // Move focus to the new slide's heading, so keyboard and screen reader users land on it.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const frame = requestAnimationFrame(() => {
      const current = pages.current?.querySelector<HTMLElement>('section:not([inert])');
      current?.scrollTo({ top: 0 });
      current?.querySelector<HTMLElement>('[data-slide-title]')?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [index]);

  return (
    <div ref={pages} className={css.turner}>
      <AnimatePresence custom={pull}>
        <Page key={group} slide={slide} pull={pull} still={still}>
          {children}
        </Page>
      </AnimatePresence>
    </div>
  );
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
