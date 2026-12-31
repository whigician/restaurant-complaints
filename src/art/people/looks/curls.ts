/**
 * A cloud of curls: a closed outline with a bump between every two points. Go around clockwise.
 * `swell` is the size of the bumps: 0.5 is a half circle, more is flatter.
 */
export function curls(points: readonly (readonly [x: number, y: number])[], swell = 0.56): string {
  const first = points[0]!;
  const bumps = [...points.slice(1), first].map(([x, y], index) => {
    const [fromX, fromY] = points[index]!;
    const radius = (Math.hypot(x - fromX, y - fromY) * swell).toFixed(1);
    return `A${radius} ${radius} 0 0 1 ${x} ${y}`;
  });
  return `M${first.join(' ')}${bumps.join('')}Z`;
}
