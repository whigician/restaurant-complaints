/** A long white apron. `sway` moves its hem. It starts behind the vest, so it stays closed when he bows. */
export const apron = (sway: number) =>
  `M-43-12H45L50 15C54 46 ${(60 + sway * 0.5).toFixed(1)} 92 ${(57 + sway).toFixed(1)} 138Q${(2 + sway * 1.2).toFixed(1)} 149 ${(sway - 53).toFixed(1)} 138C${(sway * 0.5 - 57).toFixed(1)} 92-52 46-47 15Z`;

/**
 * The side away from the light, and two folds: a point at the top, wide at the hem. `side` is 1 seen from
 * the side. Towards the front (0), the shade closes and one fold comes to the middle.
 */
export const folds = (sway: number, side: number) => {
  const shade = (width: number) => width * side;
  return `M-43-12L-47 15C-52 46 ${(sway * 0.5 - 57).toFixed(1)} 92 ${(sway - 53).toFixed(1)} 138L${(sway - 53 + shade(14)).toFixed(1)} ${(138 + shade(3)).toFixed(1)}C${(sway * 0.5 - 57 + shade(14)).toFixed(1)} 92 ${(-52 + shade(11)).toFixed(1)} 46 ${(-47 + shade(9)).toFixed(1)} 15L${(-43 + shade(7)).toFixed(1)}-12Z${pleat(-4.5 - 7.5 * side, 36, 9, sway)}${pleat(27 + 14 * (1 - side), 26, 11 * side, sway)}`;
};

const pleat = (x: number, top: number, width: number, sway: number) => {
  const low = x * 1.12 + sway;
  const point = x + width / 3;
  return `M${point.toFixed(1)} ${top}C${(x + sway * 0.4).toFixed(1)} ${top + 30} ${(low - 1).toFixed(1)} 114 ${low.toFixed(1)} 142h${width.toFixed(1)}C${(low + width * 0.7).toFixed(1)} 114 ${(x + width / 3 + sway * 0.4).toFixed(1)} ${top + 30} ${point.toFixed(1)} ${top}Z`;
};
