// What a Media title comes on. Mirrors MEDIA_FORMATS in api/src/modules/media/media.type.ts.
export const MediaFormatUtil = {
  DVD: 'DVD',
  BLU_RAY: 'BLU_RAY',
  UHD_4K: 'UHD_4K',
  CD: 'CD',
  VINYL: 'VINYL',
  GAME_DISC: 'GAME_DISC',
  CARTRIDGE: 'CARTRIDGE',
} as const;
export type MediaFormatUtil = (typeof MediaFormatUtil)[keyof typeof MediaFormatUtil];

export const MEDIA_FORMAT_LABELS: Record<MediaFormatUtil, string> = {
  DVD: 'DVD',
  BLU_RAY: 'Blu-ray',
  UHD_4K: '4K',
  CD: 'CD',
  VINYL: 'Vinyl',
  GAME_DISC: 'Game disc',
  CARTRIDGE: 'Cartridge',
};
