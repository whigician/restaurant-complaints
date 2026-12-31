import { useRef, useState, type PointerEvent } from 'react';
import type { Voice } from '../../lib/voice.ts';
import type { Sight } from '../../motion/useGaze.ts';
import { Cat } from '../animals/Cat.tsx';
import { Cloche, Glass, PlateSide } from '../Food.tsx';
import { Customer } from '../people/Couple.tsx';
import { CHEF_LOOK } from '../people/looks/chef.tsx';
import { Person } from '../people/Person.tsx';
import { CUSTOMER } from '../people/poses.ts';
import { useReaction } from '../people/useReaction.ts';
import css from './DiningRoom.module.css';
import { Floor, Hatch, NightWindow } from './Room.tsx';
import { AT_TABLE, CAT, CUSTOMER_SEAT, DISH, HATCH, PEOPLE, STAGE, TABLE } from './stage.ts';
import type { Moment } from './story.ts';
import { Chair, Dish, RoundTable, Shoe } from './Table.tsx';
import { WalkingWaiter } from './WalkingWaiter.tsx';

export type Speaker = 'waiter' | 'customer';

interface DiningRoomProps {
  /** What there is to see, for people who cannot. */
  title: string;
  moment: Moment;
  /** Seconds before the waiter comes in. Leave out when he is at the table already. */
  enter?: number;
  speaker?: Speaker | null;
  voice?: Voice | boolean | null;
  /** Somebody pressed the customer. */
  onCustomer?: () => void;
}

const clamp = (value: number) => Math.max(-1.4, Math.min(1.4, value));

/** Hands are drawn a little bigger than life, so what they hold has to shrink. */
const IN_HAND = DISH.size / PEOPLE / 1.12;

/** The restaurant in one picture: a waiter, a guest, a cook and a cat. The lesson begins and ends here. */
export function DiningRoom({ title, moment, enter, speaker = null, voice = null, onCustomer }: DiningRoomProps) {
  const { chef, dish, over } = moment;
  const [touched, setTouched] = useState({ cat: 0, chef: 0, waiter: 0, dish: 0 });
  const hiding = useReaction(touched.chef, 1100);
  const bowing = useReaction(touched.waiter, 1300) && over;
  // "Excuse me" comes with a raised hand. After that she points at the dish.
  const greeting = useReaction(speaker === 'customer' ? 1 : 0, 1100);
  const customer = speaker === 'customer' ? (greeting ? 'calling' : 'showing') : moment.customer;
  const waiter = bowing ? 'apologizing' : speaker === 'waiter' ? 'asking' : moment.waiter;

  // On its way to the table, the dish has everybody's attention.
  const customerSees = useRef<Sight | null>(null);
  const chefSees = useRef<Sight | null>(null);
  const catSees = useRef<Sight | null>(null);
  const follow = (x: number) => {
    const carried = dish === 'carried';
    customerSees.current = carried ? { x: clamp((CUSTOMER_SEAT.x - x) / 130), y: -0.7 } : null;
    chefSees.current = carried ? { x: clamp((x - HATCH.x) / 130), y: 0.3 } : null;
    catSees.current = carried ? { x: clamp((x - CAT.x) / 400), y: -1 } : null;
  };

  const touch = ({ target }: PointerEvent<SVGSVGElement>) => {
    const who = target instanceof Element ? target.closest<SVGElement>('[data-touch]')?.dataset['touch'] : null;
    if (who === 'customer') onCustomer?.();
    else if (who) setTouched((all) => ({ ...all, [who]: all[who as keyof typeof all] + 1 }));
  };

  return (
    <svg
      viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}
      role="img"
      aria-label={title}
      className={css.scene}
      onPointerDown={touch}
    >
      <Floor />
      <NightWindow x={640} y={196} />
      <g transform={`translate(${HATCH.x} ${HATCH.y})`}>
        <Hatch>
          <g data-touch="chef" transform="translate(0 2) scale(.66)">
            <Person look={CHEF_LOOK} stance={CUSTOMER[hiding ? 'hiding' : chef]} watch={chefSees} curious={over} />
          </g>
        </Hatch>
      </g>

      <Chair x={CUSTOMER_SEAT.x + 6} y={CUSTOMER_SEAT.y} />
      <g
        data-touch={onCustomer && 'customer'}
        transform={`translate(${CUSTOMER_SEAT.x} ${CUSTOMER_SEAT.y}) scale(${PEOPLE})`}
      >
        <Customer
          stance={customer}
          voice={speaker === 'customer' ? voice : null}
          listening={speaker === 'waiter'}
          watch={customerSees}
          curious={over && !speaker}
        />
      </g>
      <RoundTable>
        <Shoe x={128} y={212} tapping={customer === 'hungry'} />
      </RoundTable>
      <g transform={`translate(${TABLE.x} ${TABLE.y + 2}) scale(1.1)`}>
        <Glass x={160} />
      </g>
      {dish !== 'kitchen' && dish !== 'carried' && (
        <g data-touch="dish">
          <Dish hot={dish === 'hot'} covered={dish === 'covered'} touched={touched.dish} />
        </g>
      )}

      <g data-touch="waiter">
        <WalkingWaiter
          {...AT_TABLE}
          enter={enter}
          onStep={follow}
          stance={waiter}
          voice={speaker === 'waiter' ? voice : null}
          listening={speaker === 'customer'}
          curious={over && !speaker}
          holding={
            dish === 'carried' && (
              <g transform={`scale(${IN_HAND})`}>
                <PlateSide hot={false} shadow={false} covered />
              </g>
            )
          }
          gripping={
            (dish === 'cold' || dish === 'hot') && (
              <g transform={`translate(0 ${97 * IN_HAND - 4}) scale(${IN_HAND})`}>
                <Cloche />
              </g>
            )
          }
        />
      </g>
      <g data-touch="cat" className={css.cat}>
        <g transform={`translate(${CAT.x} ${CAT.y})`}>
          <Cat poke={touched.cat} watch={catSees} curious={over} />
        </g>
      </g>
    </svg>
  );
}
