/** From 0 to 1, slow at both ends. For moves that have to take a fixed time, where a spring does not fit. */
export const ease = (share: number) => {
  const part = Math.min(Math.max(share, 0), 1);
  return part * part * (3 - 2 * part);
};
