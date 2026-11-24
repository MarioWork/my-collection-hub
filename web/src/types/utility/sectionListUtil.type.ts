// A section's lists that each keep a layout of their own: its entries, its collections, and the items inside a
// collection.
export const SectionListUtil = {
  ENTRIES: 'entries',
  COLLECTIONS: 'collections',
  ITEMS: 'items',
} as const;

export type SectionListUtil = (typeof SectionListUtil)[keyof typeof SectionListUtil];
