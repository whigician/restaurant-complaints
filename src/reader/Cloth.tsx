import { cancelFrame, frame, type FrameData, type MotionValue } from 'motion/react';
import { useEffect, useId, useRef } from 'react';
import type { Tone } from '../content/types.ts';
import { Spring } from '../motion/spring.ts';
import { useParts } from '../motion/useParts.ts';
import css from './Cloth.module.css';
import { clothFront, clothPaths, clothWidth, ROOM, SCALLOP, type Pull } from './clothShape.ts';

/**
 * The tablecloth that is pulled across the stage when the slide changes. It leads where the
 * learner pressed and trails above and below, as cloth does when one hand pulls it, and it
 * wears the color of the slide it uncovers.
 */
export function Cloth({ turned, pull, tone }: { turned: MotionValue<number>; pull: Pull; tone: Tone }) {
  const pattern = useId();
  const svg = useRef<SVGSVGElement>(null);
  const parts = useParts(svg);

  // Drawn in the very step in which the edge of the new slide moves. If the cloth were a frame
  // behind, that edge would come out from under it whenever the browser is busy.
  useEffect(() => {
    const lag = new Spring(0, 210, 17);
    let front = clothFront(pull, 0);
    const draw = ({ timestamp, delta }: FrameData) => {
      const done = turned.get();
      if (!svg.current || done >= 1) return;
      const before = front;
      front = clothFront(pull, done);
      const speed = Math.abs(front - before) / Math.max(delta / 1000, 0.004);
      svg.current.style.transform = `translateX(${(front - ROOM).toFixed(1)}px)`;
      const paths = clothPaths(pull, lag.step(Math.min(speed * 0.05, 150), delta / 1000), timestamp);
      for (const [name, d] of Object.entries(paths)) parts.current[name]?.setAttribute('d', d);
    };
    frame.render(draw, true);
    return () => cancelFrame(draw);
  }, [parts, pull, turned]);

  return (
    <div className={css.cloth} data-back={!pull.forward || undefined} data-tone={tone} aria-hidden="true">
      <svg
        ref={svg}
        width={clothWidth(pull.width) + ROOM * 2}
        height={pull.height}
        // Waits outside until the first frame.
        style={{ transform: `translateX(${pull.width + 400}px)` }}
      >
        <defs>
          <pattern id={pattern} width="64" height="64" patternUnits="userSpaceOnUse">
            <rect width="64" height="64" fill="#fff" />
            <rect width="32" height="64" fill="var(--weave)" opacity=".42" />
            <rect width="64" height="32" fill="var(--weave)" opacity=".42" />
          </pattern>
        </defs>
        <path data-part="shade" className={css.shade} />
        <path data-part="cloth" fill={`url(#${pattern})`} />
        <path data-part="fold0" className={css.fold} />
        <path data-part="fold1" className={css.fold} />
        <path data-part="fold2" className={css.fold} />
        <path data-part="hem" className={css.hem} />
        <path data-part="lace" className={css.lace} strokeDasharray={`0 ${SCALLOP}`} />
      </svg>
    </div>
  );
}
