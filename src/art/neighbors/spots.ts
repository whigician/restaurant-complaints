/** Where each problem is in the building drawing (490 x 640), for highlights, buttons and the phone "camera". */
export const BUILDING_SPOTS = {
  music: { x: 66, y: 122, w: 150, h: 118 },
  dog: { x: 274, y: 122, w: 150, h: 118 },
  smell: { x: 66, y: 292, w: 150, h: 118 },
  laundry: { x: 274, y: 292, w: 150, h: 118 },
  garage: { x: 266, y: 470, w: 160, h: 170 },
} as const;

export type Trouble = keyof typeof BUILDING_SPOTS;
