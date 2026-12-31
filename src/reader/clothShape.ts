/** How the tablecloth between two slides is pulled, and the outline it has on the way. */
export interface Pull {
  forward: boolean;
  /** Height at which the cloth is pulled: where the learner pressed. */
  y: number;
  width: number;
  height: number;
}

/** Room around the cloth for the part that runs ahead and the part that lags behind. */
export const ROOM = 190;

/** Distance between two scallops of the lace. */
export const SCALLOP = 46;

export const clothWidth = (stage: number) => Math.min(Math.max(stage * 0.36, 240), 560);

/** The seam between the two slides stays hidden under the cloth, this far from its front edge. */
const SEAM = 0.66;

/** Front edge of the cloth when `turned` (0 to 1) of the way is done. */
export function clothFront({ width }: Pull, turned: number): number {
  const from = width + 26;
  const to = -clothWidth(width) - ROOM;
  return from + (to - from) * turned;
}

/** Where the new slide begins, seen from the side the cloth came in. */
export const seamAt = (pull: Pull, turned: number): number =>
  Math.max(clothFront(pull, turned) + clothWidth(pull.width) * SEAM, 0);

/** The other way around: how much of the way is done when the seam gets to `x`, from 0 (left) to 1 (right). */
export function turnedAt(pull: Pull, x: number): number {
  const place = (pull.forward ? x : 1 - x) * pull.width;
  const start = clothFront(pull, 0);
  return (start + clothWidth(pull.width) * SEAM - place) / (start - clothFront(pull, 1));
}

type Line = readonly (readonly [x: number, y: number])[];

const join = (line: Line) =>
  line.map(([x, y], index) => `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
const back = (line: Line) => join([...line].reverse()).replace('M', 'L');
const scalloped = (line: Line) =>
  line.map(([x, y], index) => `${index ? 'A25 25 0 0 0 ' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

/**
 * The paths of the cloth. It leads at the height where it is pulled and trails above and below by up
 * to `lag`, with a small ripple running down it.
 */
export function clothPaths(pull: Pull, lag: number, time: number): Record<string, string> {
  const width = clothWidth(pull.width);
  const rows = Math.ceil((pull.height + 140) / SCALLOP);
  /** A line down the cloth, `x` from its front edge. The further back, the less it trails. */
  const line = (x: number, trail: number, shift = 0): Line =>
    Array.from({ length: rows + 1 }, (_, row) => {
      const y = row * SCALLOP - 70;
      const away = (y - pull.y) / (pull.height * 0.44);
      const behind = lag * trail * (1 - Math.exp(-away * away)) + Math.sin(y / 74 + time / 120) * 5;
      return [ROOM + x + behind, y + shift];
    });

  const cloth = `${scalloped(line(0, 1))}${back(line(width, 0.82))}Z`;
  const folds = [0.3, 0.52, 0.78].map((place, index) => {
    const trail = 1 - place * 0.2;
    const thick = 26 + Math.sin(time / 210 + index * 2) * 13;
    return `${join(line(width * place, trail))}${back(line(width * place + thick, trail))}Z`;
  });
  return {
    shade: cloth,
    cloth,
    hem: join(line(44, 0.99)),
    lace: join(line(15, 1, SCALLOP / 2)),
    fold0: folds[0]!,
    fold1: folds[1]!,
    fold2: folds[2]!,
  };
}
