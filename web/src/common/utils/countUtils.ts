// The word that goes with a count: the singular for exactly one, the plural otherwise ("1 item", "0 items").
export function countWord(count: number, singular: string, plural: string): string {
  return count === 1 ? singular : plural;
}

// A count with its word: "1 statue", "12 statues".
export function countLabel(count: number, singular: string, plural: string): string {
  return `${count} ${countWord(count, singular, plural)}`;
}
