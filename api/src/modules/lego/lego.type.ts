// What other modules may import from lego (node-ts-api §3): which entries are Lego sets.
import type { Prisma } from '../../generated/prisma/client.ts';
import { LEGO_SECTION } from '../../lib/sections.ts';

// Which entries are Lego sets: the Lego section's, each with its details row.
export const LEGO_ENTRY_WHERE = {
  section: LEGO_SECTION,
  legoDetails: { isNot: null },
} as const satisfies Prisma.EntryWhereInput;
