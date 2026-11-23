// The managed lists a section's Configurations page can hold, each named as it appears in the URL
// (/funko/configurations/categories). Books will add authors.
export const ManagedListUtil = {
  CATEGORIES: 'categories',
  SERIES: 'series',
  MAKERS: 'makers',
  SCALES: 'scales',
  PLATFORMS: 'platforms',
  AUTHORS: 'authors',
} as const;
export type ManagedListUtil = (typeof ManagedListUtil)[keyof typeof ManagedListUtil];
