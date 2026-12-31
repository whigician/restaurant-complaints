import type { Voice } from '../lib/voice.ts';
import { useEntrance } from '../motion/Entrance.tsx';
import css from './Crew.module.css';
import { Chef } from './people/Chef.tsx';
import { Customer } from './people/Couple.tsx';
import type { ChefStance, CustomerStance } from './people/poses.ts';

/** How the order at the pass is going. */
export type OrderState = 'waiting' | 'wrong' | 'hint' | 'right';

const CHEF_DOES: Record<OrderState, ChefStance> = {
  waiting: 'reading',
  wrong: 'puzzled',
  hint: 'helping',
  right: 'kiss',
};

const CUSTOMER_DOES: Record<OrderState, CustomerStance> = {
  waiting: 'calm',
  wrong: 'worried',
  hint: 'calm',
  right: 'happy',
};

/** High enough for the chef's hat and the customer's hair. */
const FRAME = '-126 -286 252 286';

interface CrewProps {
  order: OrderState;
  /** The finished sentence while it is read out: the customer says it, and the chef listens. */
  voice: Voice | null;
}

/** The two people at the pass: the chef who needs the order, and the customer who has the complaint. */
export function Crew({ order, voice }: CrewProps) {
  const left = useEntrance(0.07, 0.15);
  const right = useEntrance(0.07, 0.85);
  return (
    <div className={css.crew} aria-hidden="true">
      <svg viewBox={FRAME}>
        <Chef stance={voice ? 'proud' : CHEF_DOES[order]} enter={left(4)} listening={voice !== null} />
      </svg>
      <svg viewBox={FRAME}>
        <Customer stance={voice ? 'explaining' : CUSTOMER_DOES[order]} enter={right(5)} voice={voice} />
      </svg>
    </div>
  );
}
