// What other modules may import from lego (node-ts-api §3): which entries are Lego sets, and the limits of a set's
// fields.
import type { Prisma } from '../../generated/prisma/client.ts';
import { LEGO_SECTION } from '../../lib/sections.ts';

// Which entries are Lego sets: the Lego section's, each with its details row.
export const LEGO_ENTRY_WHERE = {
  section: LEGO_SECTION,
  legoDetails: { isNot: null },
} as const satisfies Prisma.EntryWhereInput;

// A plausible year: the first LEGO bricks to a far future. Matches the `lego_details_year_chk` check in the lego
// migration.
export const LEGO_YEAR_MIN = 1949;
export const LEGO_YEAR_MAX = 2100;

// A piece count is positive (`lego_details_piece_count_chk`); the top is far above the biggest set ever sold, a typo
// guard rather than a rule.
export const LEGO_PIECE_COUNT_MIN = 1;
export const LEGO_PIECE_COUNT_MAX = 100_000;

// The set number as printed on the box: "75192", "10294-1". Text, so a suffix or a leading zero stays as typed.
export const LEGO_SET_NUMBER_MAX_LENGTH = 20;
