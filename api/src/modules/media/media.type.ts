// What other modules (and the seed) may import from media (node-ts-api §3): the fixed value sets of a title.

// What a title is. Matches the `MediaType` enum in prisma/schema.prisma; the repository fails to compile if the two
// drift apart.
export const MEDIA_TYPES = ['MOVIE', 'TV_SERIES', 'GAME', 'MUSIC'] as const;
export type MediaType = (typeof MEDIA_TYPES)[number];

// What a title comes on. Matches the `MediaFormat` enum in prisma/schema.prisma.
export const MEDIA_FORMATS = ['DVD', 'BLU_RAY', 'UHD_4K', 'CD', 'VINYL', 'GAME_DISC', 'CARTRIDGE'] as const;
export type MediaFormat = (typeof MEDIA_FORMATS)[number];

// A plausible release year. Matches the `media_details_year_chk` check in the media migration.
export const MEDIA_YEAR_MIN = 1870;
export const MEDIA_YEAR_MAX = 2100;
