// How a list of entries is shown: a large grid, a small grid, or a list (a table on desktop, rows on phones).
export const EntryLayoutUtil = {
  LARGE_GRID: 'large-grid',
  SMALL_GRID: 'small-grid',
  LIST: 'list',
} as const;

export type EntryLayoutUtil = (typeof EntryLayoutUtil)[keyof typeof EntryLayoutUtil];
