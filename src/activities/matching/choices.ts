import type { MatchPair } from '../../content/types.ts';
import { shuffle } from '../../lib/shuffle.ts';

/** With fewer replies than this, the last ones could be matched without reading them. */
const FEWEST = 3;

/**
 * The replies to choose from: the right one, and others still to be used. When those run out, used ones come back.
 * A reply that would also be a good answer is never offered as a wrong one.
 */
export function choicesFor(
  pair: MatchPair,
  pairs: readonly MatchPair[],
  solved: ReadonlySet<string>,
  offer: number,
  seed: string,
): MatchPair[] {
  const wrong = shuffle(
    pairs.filter(({ id }) => id !== pair.id && !pair.alsoFits?.includes(id)),
    `${seed}-${pair.id}`,
  );
  const unused = wrong.filter(({ id }) => !solved.has(id)).slice(0, offer - 1);
  const used = wrong.filter(({ id }) => solved.has(id)).slice(0, Math.max(0, FEWEST - 1 - unused.length));
  return shuffle([pair, ...unused, ...used], `${seed}-${pair.id}-order`);
}
