import { useAnimate, useReducedMotion } from 'motion/react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useEntrance } from '../../motion/Entrance.tsx';
import { useDelayed } from '../../motion/useDelayed.ts';
import { C } from '../palette.ts';
import css from './Neighbors.module.css';
import { wallDeep } from './walls.ts';

interface FrameProps {
  x: number;
  y: number;
  w: number;
  h: number;
  calm: boolean;
  active?: boolean;
  /** Goes up with every wrong answer, and the trouble in the active window gets worse. */
  fuss?: number;
  /** Its turn when the blinds go up. */
  order: number;
  children: (calm: boolean) => ReactNode;
  /** Noise and smells that leave through the window. */
  out?: ReactNode;
}

/** A window with a roller blind. What changes inside changes behind it. */
export function Frame({ x, y, w, h, calm, active, fuss = 0, order, children, out }: FrameProps) {
  const clip = useId();
  const at = useEntrance(0.09, 0.2);
  const still = useReducedMotion();
  const inside = useDelayed(calm, still ? 0 : 330);
  const [blind, animate] = useAnimate<SVGGElement>();
  const frame = useRef<SVGGElement>(null);

  const opened = useRef(false);
  const delay = at(order + 2);
  useEffect(() => {
    if (!blind.current) return;
    const up = -h - 8;
    const move = !opened.current
      ? animate(blind.current, { y: [0, up] }, { duration: 0.6, delay, ease: [0.5, 0, 0.2, 1] })
      : animate(
          blind.current,
          { y: [up, 0, 0, up] },
          { duration: 1, times: [0, 0.3, 0.42, 1], ease: ['easeIn', 'linear', [0.5, 0, 0.2, 1]] },
        );
    void move.then(() => {
      opened.current = true;
    });
    return () => move.complete();
  }, [animate, blind, calm, delay, h]);

  const last = useRef(fuss);
  useEffect(() => {
    if (fuss === last.current) return;
    last.current = fuss;
    if (!active || still) return;
    frame.current?.animate(
      [
        'none',
        'translate(-5px, 1px) rotate(-1.4deg)',
        'translate(5px, -2px) rotate(1.3deg)',
        'translate(-3px, 1px)',
        'none',
      ].map((transform) => ({ transform })),
      { duration: 170, iterations: 3 },
    );
  }, [active, fuss, still]);

  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={clip}>
        <rect width={w} height={h} rx="8" />
      </clipPath>
      <g ref={frame} className={css.frame}>
        {active && (
          <rect className={css.pulse} x="-17" y="-17" width={w + 34} height={h + 34} rx="22" fill={C.butter} />
        )}
        <rect x="-9" y="-9" width={w + 18} height={h + 18} rx="14" fill={C.white} />
        <g clipPath={`url(#${clip})`}>
          {children(inside)}
          <g ref={blind}>
            <rect width={w} height={h + 4} fill={C.icePale} />
            <path
              d={Array.from({ length: Math.floor(h / 15) }, (_, slat) => `M0 ${(slat + 1) * 15}H${w}`).join('')}
              stroke={C.ice}
              strokeWidth="2.5"
            />
            <rect y={h - 6} width={w} height="10" fill={C.iceDeep} />
            <circle cx={w / 2} cy={h - 1} r="5" fill={C.white} />
          </g>
        </g>
        <rect x="-17" y={h + 5} width={w + 34} height="12" rx="4" fill={C.white} />
        <rect x="-11" y={h + 17} width={w + 22} height="5" fill={wallDeep} />
        {!calm && out}
      </g>
    </g>
  );
}
