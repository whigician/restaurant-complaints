import type { SlideId, SlideMeta } from '../content/types.ts';

/** What the reader gives to every slide, and to the ending. */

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
