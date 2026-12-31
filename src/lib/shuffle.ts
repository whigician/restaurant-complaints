/** Small seeded generator, so a scramble is the same for everyone in the room. */
function random(seed: string) {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state = Math.imul(state ^ (state >>> 15), 2246822507);
    state = Math.imul(state ^ (state >>> 13), 3266489909);
    state ^= state >>> 16;
    return (state >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], seed: string): T[] {
  const next = random(seed);
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/** Shuffle until it no longer reads correctly (compared by value, so twins do not fool it). */
export function scramble(items: readonly string[], seed: string): number[] {
  const indexes = items.map((_, index) => index);
  if (new Set(items).size < 2) return indexes;
  for (let attempt = 0; ; attempt++) {
    const order = shuffle(indexes, `${seed}-${attempt}`);
    const right = order.filter((from, to) => items[from] === items[to]).length;
    if (right <= Math.max(1, Math.floor(items.length / 4))) return order;
  }
}
