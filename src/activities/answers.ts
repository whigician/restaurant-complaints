/** The rules of the exercises, kept apart from the screens that use them. */

/** Compares typed answers kindly: case, spaces, a leading article and end punctuation do not matter. */
export function isAccepted(typed: string, accept: readonly string[]): boolean {
  const tidy = (text: string) =>
    text
      .trim()
      .toLowerCase()
      .replace(/^(a|the)\s+/, '')
      .replace(/[.!?]+$/, '');
  return accept.some((answer) => tidy(answer) === tidy(typed));
}

export const wordsOf = (sentence: string) => sentence.split(' ');

/** Which places already hold the right word. Compared by word, so two identical words are interchangeable. */
export function placesRight(words: readonly string[], order: readonly number[]): boolean[] {
  return order.map((from, to) => words[from] === words[to]);
}
