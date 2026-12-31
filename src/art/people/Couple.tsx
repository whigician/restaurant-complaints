import type { ReactNode } from 'react';
import { CUSTOMER_LOOK } from './looks/customer.tsx';
import { WAITER_LOOK } from './looks/waiter.tsx';
import { Person } from './Person.tsx';
import { CUSTOMER, WAITER, type CustomerStance, type WaiterStance } from './poses.ts';
import type { Life } from './usePuppet.ts';

export const Waiter = ({
  stance,
  ...rest
}: Life & { stance: WaiterStance; holding?: ReactNode; gripping?: ReactNode }) => (
  <Person look={WAITER_LOOK} stance={WAITER[stance]} {...rest} />
);

export const Customer = ({ stance, ...rest }: Life & { stance: CustomerStance }) => (
  <Person look={CUSTOMER_LOOK} stance={CUSTOMER[stance]} facing="left" {...rest} />
);
