export interface Point {
  x: number;
  y: number;
}

/** A cubic curve: two ends and the two points that bend it. */
export type Curve = readonly [Point, Point, Point, Point];

const STEPS = 7;
const at = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/**
 * A place on the curve (0 to 1), the direction to its right-hand side there, and the radius of the
 * bend: positive when it bends to the right.
 */
export function along([a, b, c, d]: Curve, t: number) {
  const u = 1 - t;
  const mix = (key: 'x' | 'y') =>
    u * u * u * a[key] + 3 * u * u * t * b[key] + 3 * u * t * t * c[key] + t * t * t * d[key];
  const pace = (key: 'x' | 'y') =>
    3 * (u * u * (b[key] - a[key]) + 2 * u * t * (c[key] - b[key]) + t * t * (d[key] - c[key]));
  const turn = (key: 'x' | 'y') => 6 * (u * (c[key] - 2 * b[key] + a[key]) + t * (d[key] - 2 * c[key] + b[key]));
  const [dx, dy] = [pace('x'), pace('y')];
  const length = Math.hypot(dx, dy) || 1;
  const bend = dy * turn('x') - dx * turn('y');
  return {
    x: mix('x'),
    y: mix('y'),
    sideX: dy / length,
    sideY: -dx / length,
    radius: length ** 3 / (bend || 1e-6),
  };
}

/**
 * A line that follows the curve at a distance to its right-hand side (or its left, when negative).
 * On the inside of a sharp bend there is less room than that. The line stays short of the middle of
 * the bend there, or it would tie itself into a knot.
 */
const beside = (curve: Curve, from: number, to: number, reach: (t: number) => number): Point[] =>
  Array.from({ length: STEPS + 1 }, (_, step) => {
    const t = from + ((to - from) * step) / STEPS;
    const { x, y, sideX, sideY, radius } = along(curve, t);
    const wanted = reach(t);
    const far = wanted * radius > 0 ? Math.sign(wanted) * Math.min(Math.abs(wanted), Math.abs(radius) * 0.92) : wanted;
    return { x: x + sideX * far, y: y + sideY * far };
  });

/**
 * Part of an arm as a solid shape. `right` and `left` say how far it reaches to either side of the
 * curve, so one function draws the sleeve and the shadow on its underside. `cap` rounds the start.
 */
export function tube(
  curve: Curve,
  from: number,
  to: number,
  right: (t: number) => number,
  left: (t: number) => number,
  cap = false,
): string {
  const one = beside(curve, from, to, right);
  const other = beside(curve, from, to, (t) => -left(t)).reverse();
  const radius = ((right(from) + left(from)) / 2).toFixed(1);
  const start = one[0]!;
  return `M${smooth(one)}L${smooth(other)}${cap ? `A${radius} ${radius} 0 0 1 ${at(start.x, start.y)}` : ''}Z`;
}

/** A soft line through a row of points. */
function smooth(points: Point[]): string {
  const [first, ...rest] = points as [Point, ...Point[]];
  let path = at(first.x, first.y);
  rest.forEach((point, index) => {
    const next = rest[index + 1];
    path += next
      ? `Q${at(point.x, point.y)} ${at((point.x + next.x) / 2, (point.y + next.y) / 2)}`
      : `L${at(point.x, point.y)}`;
  });
  return path;
}
