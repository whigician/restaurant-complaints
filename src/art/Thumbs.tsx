import type { ReactNode } from 'react';
import type { SlideId } from '../content/types.ts';
import { C } from './palette.ts';

/** Small pictures for the slide rail, on a 34 x 34 grid. */
const THUMBS: Record<SlideId, ReactNode> = {
  cover: (
    <>
      <path d="M8 27a13 13 0 1 1 7 3c-3 2-7 2.5-11 2 2-1.5 3.5-3 4-5z" fill={C.white} />
      <circle cx="18" cy="17" r="6.5" fill={C.butterDeep} />
      <circle cx="19" cy="16" r="3" fill={C.tomato} />
    </>
  ),
  'warm-up': (
    <>
      <path d="M6 32V6h22v26z" fill={C.coral} />
      <path d="M4 5h26v4H4z" fill={C.white} />
      <path d="M10 13h5v6h-5zM19 13h5v6h-5zM10 23h5v5h-5z" fill={C.butter} />
      <path d="M19 32V23h5v9z" fill={C.ink} />
    </>
  ),
  watch: (
    <path
      d="M12 8.5v17a1.5 1.5 0 0 0 2.3 1.3l13-8.5a1.5 1.5 0 0 0 0-2.6l-13-8.5A1.5 1.5 0 0 0 12 8.5z"
      fill={C.white}
    />
  ),
  quiz: (
    <>
      <path d="M8 5h18v24l-3-2.5-3 2.5-3-2.5-3 2.5-3-2.5L8 29z" fill={C.white} />
      <path
        d="m12.5 15.5 3.5 3.5 6-7"
        fill="none"
        stroke={C.basilDeep}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  vocabulary: (
    <>
      <path d="M5 24a12 12 0 0 1 24 0z" fill={C.tomato} />
      <rect x="3" y="25" width="28" height="4" rx="2" fill={C.ink} />
      <circle cx="17" cy="9.5" r="2.5" fill={C.ink} />
    </>
  ),
  language: (
    <>
      <path d="M4 8a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-8l-6 4v-4.5A4 4 0 0 1 4 14z" fill={C.white} />
      <path
        d="M27 12h.500A3.5 3.5 0 0 1 31 15.5V22a4 4 0 0 1-2 3.5V30l-6-4h-7a4 4 0 0 1-4-4v-1h8a7 7 0 0 0 7-7z"
        fill={C.ink}
      />
    </>
  ),
  practice: (
    <>
      <rect x="2" y="7" width="30" height="4" rx="2" fill={C.butter} />
      <path d="M5 10h7v15H5zM14 10h7v12h-7zM23 10h6v17h-6z" fill={C.white} />
    </>
  ),
};

export function Thumb({ id }: { id: SlideId }) {
  return (
    <svg viewBox="0 0 34 34" width="34" height="34" aria-hidden="true">
      {THUMBS[id]}
    </svg>
  );
}
