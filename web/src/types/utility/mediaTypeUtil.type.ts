// What a Media title is. Mirrors MEDIA_TYPES in api/src/modules/media/media.type.ts.
export const MediaTypeUtil = {
  MOVIE: 'MOVIE',
  TV_SERIES: 'TV_SERIES',
  GAME: 'GAME',
  MUSIC: 'MUSIC',
} as const;
export type MediaTypeUtil = (typeof MediaTypeUtil)[keyof typeof MediaTypeUtil];

export const MEDIA_TYPE_LABELS: Record<MediaTypeUtil, string> = {
  MOVIE: 'Movie',
  TV_SERIES: 'TV series',
  GAME: 'Game',
  MUSIC: 'Music',
};
