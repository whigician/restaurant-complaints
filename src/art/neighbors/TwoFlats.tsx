import { useId, type ReactNode } from 'react';
import type { Voice } from '../../lib/voice.ts';
import { C } from '../palette.ts';
import { SIMGE_LOOK } from '../people/looks/simge.tsx';
import { WILSON_LOOK } from '../people/looks/wilson.tsx';
import { Person } from '../people/Person.tsx';
import { CUSTOMER } from '../people/poses.ts';
import { Frame } from './Frame.tsx';
import css from './Neighbors.module.css';
import { Bedroom, UtilityRoom } from './Rooms.tsx';
import { Sky } from './Sky.tsx';
import { TALK } from './talk.ts';
import { wall, wallDeep } from './wall.ts';

/** A doorway with a person in it. They stand behind the frame, so nothing of them can cross it. */
const opening = 'M0 640V469a88 88 0 0 1 176 0v171z';

function Doorway({ x, children }: { x: number; children: ReactNode }) {
  const clip = useId();
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-11 640V469a99 99 0 0 1 198 0v171z" fill={C.white} />
      <path d={opening} fill={C.basilDeep} />
      <path d="M0 640V469a88 88 0 0 1 22-58v229z" fill="#17523A" />
      <clipPath id={clip}>
        <path d={opening} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <g transform="translate(88 640) scale(0.96)">{children}</g>
      </g>
    </g>
  );
}

interface TwoFlatsProps {
  calm: boolean;
  /** The part of the talk on screen, and whether Simge has answered it. */
  part: string;
  answered: boolean;
  fuss: number;
  speaking: 'prompt' | 'reply' | null;
  voice: Voice | null;
}

/** Part two: Wilson cannot sleep, because of the machine on the other side of the wall. */
export function TwoFlats({ calm, part, answered, fuss, speaking, voice }: TwoFlatsProps) {
  const [wilson, simge] = TALK[part] ?? TALK['hello']!;
  const lips = (who: 'prompt' | 'reply') => (speaking === who ? (voice ?? true) : null);
  return (
    <svg viewBox="0 0 490 640" aria-hidden="true" className={css.building}>
      <Sky w={490} calm={calm} />
      <rect x="30" y="60" width="430" height="580" fill={wall} />
      <rect x="16" y="46" width="458" height="24" rx="6" fill={C.white} />
      <rect x="30" y="70" width="430" height="8" fill={wallDeep} />
      <Frame x={52} y={102} w={180} h={170} calm={calm} order={0}>
        {(quiet) => <Bedroom calm={quiet} />}
      </Frame>
      <Frame x={260} y={102} w={180} h={170} calm={calm} order={1} fuss={fuss} active={false}>
        {(quiet) => <UtilityRoom calm={quiet} />}
      </Frame>
      <Doorway x={54}>
        <Person look={WILSON_LOOK} stance={wilson} voice={lips('prompt')} listening={speaking === 'reply'} />
      </Doorway>
      <Doorway x={262}>
        <Person
          look={SIMGE_LOOK}
          facing="left"
          stance={answered ? simge : CUSTOMER.calm}
          voice={lips('reply')}
          listening={speaking === 'prompt'}
        />
      </Doorway>
    </svg>
  );
}
