import { CHEF_LOOK } from './looks/chef.tsx';
import { Person } from './Person.tsx';
import { CHEF, type ChefStance } from './poses.ts';
import type { Life } from './usePuppet.ts';

/** On the card for "chef", and behind the pass on the last slide. */
export const Chef = ({ stance, ...rest }: Life & { stance: ChefStance }) => (
  <Person look={CHEF_LOOK} stance={CHEF[stance]} {...rest} />
);
