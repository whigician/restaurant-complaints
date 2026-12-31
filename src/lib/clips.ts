/** Where a recording lives. The Design canvas build swaps this file for one that carries the sound inside it. */
export const clipUrl = (id: string) => `${import.meta.env.BASE_URL}audio/${id}.mp3`;
