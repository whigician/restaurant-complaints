/**
 * Where everything stands in the dining room, on a grid of 640 by 800. The wall and the floor go on
 * past its edges, so the picture can sit in a slide of any shape.
 */
export const STAGE = { width: 640, height: 800 } as const;

/** The guest and the waiter are drawn to the same scale. The chef is further away. */
export const PEOPLE = 1.4;

/** Where the wall meets the floor. */
export const FLOOR = 692;

/** The middle of the table top. */
export const TABLE = { x: 428, y: 568 } as const;

/** Where the dish is put down, and how big it is. */
export const DISH = { x: 388, y: 568, size: 1.12 } as const;

/** Where the guest meets the table. */
export const CUSTOMER_SEAT = { x: 510, y: 552 } as const;

/** The middle of the counter of the kitchen hatch. */
export const HATCH = { x: 342, y: 356 } as const;

/** Where the waiter stands, and where he comes from: outside the slide, to the right. */
export const AT_TABLE = { x: 140, y: 784, from: 900 } as const;

export const CAT = { x: 6, y: 790 } as const;
