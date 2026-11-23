// How tightly a grid of entry cards is packed: the large grid is comfortable, the small grid compact.
export const EntryGridDensityUtil = {
  COMFORTABLE: 'comfortable',
  COMPACT: 'compact',
} as const;

export type EntryGridDensityUtil = (typeof EntryGridDensityUtil)[keyof typeof EntryGridDensityUtil];
