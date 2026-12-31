const NUMBER = /-?(?:\d+\.?\d*|\.\d+)/g;

/**
 * A path between two others: `from` at 0, `to` at 1. Both need the same commands in the same order,
 * so every point of one knows where it belongs in the other.
 */
export function between(from: string, to: string, share: number): string {
  const goals = to.match(NUMBER) ?? [];
  let index = 0;
  return from.replace(NUMBER, (number) => {
    const start = Number(number);
    return ` ${(start + (Number(goals[index++]) - start) * share).toFixed(1)}`;
  });
}
