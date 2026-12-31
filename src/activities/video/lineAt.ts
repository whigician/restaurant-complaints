import type { TimedLine } from '../../content/types.ts';

/** Index of the line being spoken at `time`, or -1 before the first one. */
export function lineAt(lines: readonly TimedLine[], time: number): number {
  return lines.findLastIndex((line) => line.at <= time + 0.05);
}
