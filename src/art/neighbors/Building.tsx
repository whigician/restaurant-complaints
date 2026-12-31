import { C } from '../palette.ts';
import { Frame } from './Frame.tsx';
import { Garage } from './Garage.tsx';
import css from './Neighbors.module.css';
import { DogRoom, LaundryRoom, MusicRoom, SmellRoom } from './Rooms.tsx';
import { Sky } from './Sky.tsx';
import { BUILDING_SPOTS, type Trouble } from './spots.ts';
import { wall, wallDeep } from './walls.ts';

function Note({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className={css.float} style={{ animationDelay: `${delay}s` }}>
        <ellipse cx="0" cy="16" rx="8" ry="6.5" transform="rotate(-18 0 16)" fill={C.white} />
        <path
          d="M7 14V-14c6 6 14 4 14 14"
          fill="none"
          stroke={C.white}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
}

function Tick({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={css.tick}>
        <circle r="17" fill={C.basilDeep} stroke={C.white} strokeWidth="4" />
        <path
          d="M-7 0l5 6 9-11"
          fill="none"
          stroke={C.white}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
}

function Facade() {
  return (
    <g>
      <path d="M92 62V28h56v34z" fill={wallDeep} />
      <rect x="84" y="20" width="72" height="13" rx="4" fill={C.white} />
      <path d="M344 62V10M328 20h32M334 32h20" stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
      <rect x="30" y="70" width="430" height="570" fill={wall} />
      <rect x="16" y="56" width="458" height="24" rx="6" fill={C.white} />
      <rect x="30" y="80" width="430" height="8" fill={wallDeep} />
      <rect x="30" y="436" width="430" height="10" fill={C.white} />
      <rect x="30" y="446" width="430" height="6" fill={wallDeep} />
    </g>
  );
}

function FrontDoor() {
  return (
    <g transform="translate(92 470)">
      <path d="M-10 170V50a60 60 0 0 1 120 0v120z" fill={C.white} />
      <path d="M2 170V50a48 48 0 0 1 96 0v120z" fill={C.basilDeep} />
      <path d="M14 60a36 36 0 0 1 72 0v8H14z" fill={C.butter} />
      <path d="M50 24v44" stroke={C.basilDeep} strokeWidth="5" />
      <rect x="16" y="82" width="30" height="66" rx="5" fill={C.basil} />
      <rect x="54" y="82" width="30" height="66" rx="5" fill={C.basil} />
      <circle cx="84" cy="116" r="5" fill={C.butter} />
      <rect x="-18" y="160" width="136" height="10" fill={C.steel} />
    </g>
  );
}

interface BuildingProps {
  solved: ReadonlySet<string>;
  active?: string;
  fuss: number;
}

/** Part one: five neighbors, five problems. Each window calms down when its complaint is answered. */
export function Building({ solved, active, fuss }: BuildingProps) {
  const spot = BUILDING_SPOTS;
  const is = (id: Trouble) => solved.has(id);
  const view = (id: Trouble) => ({ ...spot[id], calm: is(id), active: active === id, fuss });
  return (
    <svg viewBox="0 0 490 640" aria-hidden="true" className={css.building}>
      <Sky w={490} calm={solved.size === 5} />
      <Facade />
      <Frame
        {...view('music')}
        order={0}
        out={
          <>
            <Note x={-26} y={-6} s={0.9} />
            <Note x={150} y={-20} s={0.7} delay={-0.8} />
          </>
        }
      >
        {(calm) => <MusicRoom calm={calm} />}
      </Frame>
      <Frame
        {...view('dog')}
        order={1}
        out={
          <path
            className={css.buzz}
            d="M20 22c-8 14-8 34 0 48M4 12c-12 20-12 46 0 68"
            fill="none"
            stroke={C.tomato}
            strokeWidth="6"
            strokeLinecap="round"
          />
        }
      >
        {(calm) => <DogRoom calm={calm} />}
      </Frame>
      <Frame
        {...view('smell')}
        order={2}
        out={
          <g fill="none" stroke="#7E9B2E" strokeWidth="7" strokeLinecap="round" className={css.fumes}>
            <path pathLength="1" d="M50 34c-14-15 13-24 0-42s8-22 2-34" />
            <path pathLength="1" d="M78 30c-14-17 13-27 0-46s9-24 1-38" />
            <path pathLength="1" d="M106 34c-14-15 13-24 0-42s8-22 2-34" />
          </g>
        }
      >
        {(calm) => <SmellRoom calm={calm} />}
      </Frame>
      <Frame {...view('laundry')} order={3}>
        {(calm) => <LaundryRoom calm={calm} />}
      </Frame>
      <Garage calm={is('garage')} active={active === 'garage'} fuss={fuss} />

      <FrontDoor />

      {Object.entries(spot).map(([id, box]) => is(id as Trouble) && <Tick key={id} x={box.x + box.w} y={box.y} />)}
    </svg>
  );
}
