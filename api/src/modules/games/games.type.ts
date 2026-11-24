// What other modules (and the seed) may import from games (node-ts-api §3): which entries are games, and the fixed
// value set of a game.
import type { Prisma } from '../../generated/prisma/client.ts';
import { GAMES_SECTION } from '../../lib/sections.ts';

// Which entries are games: the Games section's, each with its details row.
export const GAMES_ENTRY_WHERE = {
  section: GAMES_SECTION,
  gameDetails: { isNot: null },
} as const satisfies Prisma.EntryWhereInput;

// What a game comes on. Matches the `GameFormat` enum in prisma/schema.prisma; the repository fails to compile if the
// two drift apart.
export const GAME_FORMATS = ['DISC', 'CARTRIDGE', 'DIGITAL_CODE'] as const;
export type GameFormat = (typeof GAME_FORMATS)[number];

// A plausible release year, the same range as a Media title's. Matches the `game_details_year_chk` check in the games
// migration.
export const GAME_YEAR_MIN = 1870;
export const GAME_YEAR_MAX = 2100;
