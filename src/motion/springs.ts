/**
 * The feel of the lesson in one place. Things here are served, not faded in: they come from
 * somewhere, have weight, and need a moment to settle.
 */

/** Set down on the table: a small overshoot, then still. */
export const settle = { type: 'spring', stiffness: 260, damping: 19, mass: 1 } as const;

/** Paper and cloth: light, a little loose. */
export const paper = { type: 'spring', stiffness: 170, damping: 15, mass: 0.9 } as const;

/** Paper that comes from far away. It may still turn a little, but it does not shoot past its place. */
export const travel = { type: 'spring', stiffness: 170, damping: 21, mass: 0.9 } as const;

/** Controls: quick and firm, no wobble to wait for. */
export const snap = { type: 'spring', stiffness: 520, damping: 34, mass: 0.8 } as const;
