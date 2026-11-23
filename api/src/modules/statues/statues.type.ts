// What other modules may import from statues (node-ts-api §3): which entries are statues.
import type { Prisma } from '../../generated/prisma/client.ts';
import { STATUES_SECTION } from '../../lib/sections.ts';

// Which entries are statues: the Statues section's, each with its details row.
export const STATUES_ENTRY_WHERE = {
  section: STATUES_SECTION,
  statueDetails: { isNot: null },
} as const satisfies Prisma.EntryWhereInput;
