// The Images page: one row per entry with its images inside (the default), or every image as its own row.
export const ImageViewUtil = {
  IMAGES: 'images',
  ENTRIES: 'entries',
} as const;

export type ImageViewUtil = (typeof ImageViewUtil)[keyof typeof ImageViewUtil];
