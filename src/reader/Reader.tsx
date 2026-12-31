import { MotionConfig } from 'motion/react';
import { type ComponentType, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Lesson, SlideId } from '../content/types.ts';
import { slideProgress, useProgress, type ActivitySize } from '../lib/Progress.tsx';
import { setMuted, swish } from '../lib/sounds.ts';
import { useSpeech } from '../lib/Speech.tsx';
import type { Pull } from './clothShape.ts';
import { DrawingTools } from './Drawing.tsx';
import { useArrowKeys, useFullscreen, useMedia, useSaved, useSlideRoute } from './hooks.ts';
import { PageTurner } from './PageTurner.tsx';
import { pullFrom, useLastPress } from './pull.ts';
import css from './Reader.module.css';
import { SlideDrawer, SlideRail } from './SlideRail.tsx';
import { switchLights } from './switchLights.ts';
import { Pager, TopBar } from './TopBar.tsx';
import type { EndingProps, SlideProps } from './types.ts';
import { useDrawing } from './useDrawing.ts';

interface ReaderProps {
  lesson: Lesson;
  /** The activities on each slide, for the progress shown in the rail. */
  activities: Record<SlideId, ActivitySize[]>;
  Slide: ComponentType<SlideProps>;
  /** The small picture of a slide in the rail. */
  Thumb: ComponentType<{ id: SlideId }>;
  /** Slides that return the same key keep their state between them (the video plays on into the quiz). */
  groupOf?: (id: SlideId) => string;
  /** Shown over the lesson after the last slide. */
  Ending: ComponentType<EndingProps>;
  /** The slide to open with when the address does not name one. One past the last slide opens the ending. */
  startAt?: number;
}

/** The frame around any lesson: bar, slide rail, paging, tools. It knows nothing about restaurants. */
export function Reader({ lesson, activities, Slide, Thumb, Ending, groupOf = (id) => id, startAt = 0 }: ReaderProps) {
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
  const rail = { Thumb, slides, states, index, onPick: go };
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
          <PageTurner slide={slide} group={groupOf(slide.id)} pull={pull}>
            <Slide meta={slide} onNext={onNext} onGo={onGo} />
          </PageTurner>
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
