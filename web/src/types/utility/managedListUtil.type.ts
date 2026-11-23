// The managed lists a section's Configurations page can hold, each named as it appears in the URL
// (/funko/configurations/categories). Statues, Books and Media will add makers, scales, authors and platforms.
export const ManagedListUtil = {
  CATEGORIES: 'categories',
  SERIES: 'series',
} as const;
export type ManagedListUtil = (typeof ManagedListUtil)[keyof typeof ManagedListUtil];
