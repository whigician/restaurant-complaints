import { useEffect } from 'react';
import { Thumb } from './art/Thumbs.tsx';
import { lesson } from './content/lesson.ts';
import type { SlideId } from './content/types.ts';
import { ProgressProvider } from './lib/Progress.tsx';
import { SpeechProvider } from './lib/Speech.tsx';
import { DrawingProvider } from './reader/Drawing.tsx';
import { Reader } from './reader/Reader.tsx';
import type { SlideProps } from './reader/types.ts';
import { Finish } from './slides/Finish.tsx';
import { ACTIVITIES, preloadSlides, SLIDES } from './slides/registry.tsx';
import { SlideBoundary } from './slides/SlideBoundary.tsx';

function Slide(props: SlideProps) {
  const Content = SLIDES[props.meta.id];
  return (
    <SlideBoundary>
      <Content {...props} />
    </SlideBoundary>
  );
}

/** Watching and the quiz share one player, so moving between them keeps your place in the video. */
const groupOf = (id: SlideId) => (id === 'quiz' ? 'watch' : id);

/** `startAt` is for embeds that open the lesson at a certain slide (0 is the cover). */
export function App({ startAt }: { startAt?: number }) {
  useEffect(() => {
    const timer = setTimeout(preloadSlides, 600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <ProgressProvider>
      <SpeechProvider>
        <DrawingProvider>
          <Reader
            lesson={lesson}
            activities={ACTIVITIES}
            Slide={Slide}
            Thumb={Thumb}
            Ending={Finish}
            groupOf={groupOf}
            startAt={startAt}
          />
        </DrawingProvider>
      </SpeechProvider>
    </ProgressProvider>
  );
}
