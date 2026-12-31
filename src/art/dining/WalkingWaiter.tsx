import { useReducedMotion } from 'motion/react';
import { useRef, type ReactNode } from 'react';
import { ease } from '../../motion/ease.ts';
import { Spring } from '../../motion/spring.ts';
import { useFrames } from '../../motion/useFrames.ts';
import { useParts } from '../../motion/useParts.ts';
import { C } from '../palette.ts';
import { Waiter } from '../people/Couple.tsx';
import type { WaiterStance } from '../people/poses.ts';
import type { Life } from '../people/usePuppet.ts';
import { apron, folds } from './apron.ts';
import { PEOPLE } from './stage.ts';
import { TURN, WALK } from './story.ts';

/** From the floor to his waist. */
const LEGS = 190;
/** How far a foot swings to either side, and where the feet come to rest. */
const STRIDE = 33;
const HIPS = LEGS - 60;
const REST = [17, -15] as const;
/** A shoe is this long from the side. From the front, its toes point at us. */
const HEEL = 14;
const SHORT = 0.62;

interface WalkingWaiterProps extends Omit<Life, 'enter'> {
  stance: WaiterStance;
  /** His place at the table. He stands on `y`. */
  x: number;
  y: number;
  /** Where he comes from. */
  from: number;
  /** Seconds before he sets off. Leave out when he is there already. */
  enter?: number;
  holding?: ReactNode;
  gripping?: ReactNode;
  /** Called on every frame with the place of the hand that carries the dish. */
  onStep: (x: number) => void;
}

/** One leg and its shoe. `turned` goes from 0 to 1 while he steps around: one foot, then the other. */
function footstep(index: number, angle: number, pace: number, turned: number, bob: number) {
  const step = (turned - index * 0.35) / 0.65;
  const toes = ease(step) * 2 - 1;
  const lift = Math.sin(Math.PI * Math.min(Math.max(step, 0), 1)) * 9;
  const x = -STRIDE * Math.sin(angle) * pace + REST[index]! * (1 - pace);
  const y = -Math.max(Math.cos(angle), 0) * 17 * pace - lift;
  const length = SHORT + (1 - SHORT) * Math.abs(toes);
  return {
    leg: `M${index ? -13 : 13} ${(-HIPS + bob).toFixed(1)}L${x.toFixed(1)} ${(y - 14).toFixed(1)}`,
    shoe: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${toes < 0 ? -1 : 1} 1) rotate(${(Math.sin(angle) * -17 * pace).toFixed(1)}) translate(${(HEEL * (length - 1)).toFixed(1)} 0) scale(${length.toFixed(3)} 1)`,
  };
}

/** The waiter from head to toe. He walks in to the left, and turns around when he gets there. */
export function WalkingWaiter({ x: to, y, from, enter, onStep, ...person }: WalkingWaiterProps) {
  const root = useRef<SVGGElement>(null);
  const parts = useParts(root);
  const still = useReducedMotion();
  const comes = enter !== undefined && !still;
  const swing = useRef(0);
  const view = useRef(comes ? -1 : 1);
  const trip = useRef({ began: -1, hem: new Spring(0, 70, 7) });

  useFrames(root, (now, seconds) => {
    const { hem } = trip.current;
    if (trip.current.began < 0) trip.current.began = comes ? now + enter : now - WALK;
    const time = Math.min(Math.max((now - trip.current.began) / WALK, 0), 1);
    // Even steps, and a short one at the end.
    const last = Math.max(time - 0.8, 0);
    const done = (Math.min(time, 0.8) + last - (last * last) / 0.4) / 0.9;
    const pace = time > 0 ? 1 - last / 0.2 : 0;
    const x = from + (to - from) * done;
    const phase = Math.abs(x - from) / (STRIDE * PEOPLE);
    // He turns through the front: from the left (-1) to us (0) to the right (1).
    const turned = comes ? (now - trip.current.began - TURN.from) / TURN.takes : 1;
    const before = view.current;
    view.current = ease(turned) * 2 - 1;
    const mirror = view.current < 0 ? -1 : 1;
    const side = Math.abs(view.current);
    if (before < 0 && mirror > 0) hem.mirror();
    swing.current = -Math.sin(phase) * pace;
    onStep(x + view.current * PEOPLE * 82);
    if (turned > 1.2 && time === 1 && Math.abs(hem.speed) < 0.001) return;
    const bob = -Math.abs(Math.cos(phase)) * 8 * pace;

    const set = (part: string, name: string, value: string) => parts.current[part]?.setAttribute(name, value);
    set('trip', 'transform', `translate(${x.toFixed(1)} ${y}) scale(${PEOPLE})`);
    set('hips', 'transform', `translate(0 ${bob.toFixed(1)}) rotate(${(pace * -3).toFixed(2)})`);

    [phase, phase + Math.PI].forEach((angle, index) => {
      const { leg, shoe } = footstep(index, angle, pace, turned, bob);
      set(`leg${index}`, 'd', leg);
      set(`shoe${index}`, 'transform', shoe);
    });

    // The apron trails behind, and swings on when he stops.
    const sway = hem.step(pace * (-15 + 7 * Math.sin(phase * 2)), seconds);
    set('cloth', 'transform', `scale(${mirror} 1)`);
    set('apron', 'd', apron(sway));
    set('folds', 'd', folds(sway, side));
  });

  return (
    <g ref={root}>
      <g data-part="trip" transform={`translate(${comes ? from : to} ${y}) scale(${PEOPLE})`}>
        <ellipse cx="4" cy="2" rx="62" ry="8" fill={C.ink} opacity=".14" />
        {REST.map((x, index) => (
          <g key={x}>
            <path
              data-part={`leg${index}`}
              d={`M${index ? -13 : 13} ${-HIPS}L${x} -14`}
              stroke={index ? C.ink : '#1B0B22'}
              strokeWidth="26"
              strokeLinecap="round"
            />
            <g data-part={`shoe${index}`} transform={`translate(${x} 0)`}>
              <path d="M-14 0C-16-13-9-19 2-17 12-14 22-12 28-7 31-4 31 0 29 0z" fill={index ? '#45284F' : C.ink} />
              <path d="M-14 0h43v4h-43z" fill="#1B0B22" />
              <path
                d="M8-13C14-11 19-10 23-7"
                stroke={C.white}
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
                opacity=".6"
              />
            </g>
          </g>
        ))}
        <g data-part="hips">
          <g transform={`translate(0 ${-LEGS})`}>
            <g data-part="cloth">
              <path data-part="apron" d={apron(0)} fill={C.white} />
              <path data-part="folds" d={folds(0, 1)} fill="#CBDCE8" />
            </g>
            <Waiter {...person} swing={swing} view={view} />
          </g>
        </g>
      </g>
    </g>
  );
}
