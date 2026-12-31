import { lazy, type ComponentType } from 'react';
import { lesson } from '../content/lesson.ts';
import type { SlideId } from '../content/types.ts';
import type { ActivitySize } from '../lib/Progress.tsx';
import type { SlideProps } from '../reader/types.ts';
import { Cover } from './Cover.tsx';

const load = {
  warmUp: () => import('./WarmUp.tsx'),
  video: () => import('./Video.tsx'),
  vocabulary: () => import('./Vocabulary.tsx'),
  language: () => import('./Language.tsx'),
  practice: () => import('./Practice.tsx'),
};

const Video = lazy(load.video);

export const SLIDES: Record<SlideId, ComponentType<SlideProps>> = {
  cover: Cover,
  'warm-up': lazy(load.warmUp),
  watch: Video,
  quiz: Video,
  vocabulary: lazy(load.vocabulary),
  language: lazy(load.language),
  practice: lazy(load.practice),
};

/**
 * Fetch the other slides once the cover is on screen, so turning a page never waits.
 * One that fails here is asked for again when the learner opens it.
 */
export function preloadSlides(): void {
  for (const fetchSlide of Object.values(load)) fetchSlide().catch(() => undefined);
}

const { matchSets, video, vocabulary, phraseGroups, orderSets } = lesson;

/** What counts as finishing each slide. */
export const ACTIVITIES: Record<SlideId, ActivitySize[]> = {
  cover: [],
  'warm-up': matchSets.map((set) => ({ id: `match-${set.id}`, total: set.pairs.length })),
  watch: [{ id: 'watch', total: 1 }],
  quiz: [{ id: 'quiz', total: video.questions.length }],
  vocabulary: [{ id: 'vocabulary', total: vocabulary.length }],
  language: [{ id: 'language', total: phraseGroups.reduce((sum, group) => sum + group.phrases.length + 1, 0) }],
  practice: orderSets.map((set) => ({ id: `order-${set.id}`, total: set.sentences.length })),
};
