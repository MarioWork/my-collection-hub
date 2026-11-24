// What other modules may import from collections (node-ts-api §3): the condition list the export reuses, the
// item limits, and the facts of one copy (an item without its entry), which a new entry's first copies take too.
import { z } from 'zod';
import { IdSchema } from '../../lib/ids.ts';
import { IsoDateSchema } from '../../lib/queryParams.ts';

// Matches the `ItemCondition` enum in prisma/schema.prisma; the repositories fail to compile if the two drift apart.
export const ITEM_CONDITIONS = ['MINT_IN_BOX', 'BOX_DAMAGED', 'OUT_OF_BOX'] as const;
export type ItemCondition = (typeof ITEM_CONDITIONS)[number];

// The most an item may hold, and the most tags it may carry: the request schemas check them.
export const MAX_QUANTITY = 1000;
export const MAX_TAGS_PER_ITEM = 20;

export const ITEM_NOTES_MAX_LENGTH = 2000;
export const CURRENCY_LENGTH = 3;
// The price column is a Postgres integer: 21 million in cents is far past any funko, and the cap keeps a typo a 400.
export const MAX_PRICE_CENTS = 2_147_483_647;

const CURRENCY_PATTERN = /^[A-Z]{3}$/;

// What one copy holds besides its entry and collection: `POST /collections/:id/items` adds the entry, and every
// section's create takes it as `copies` for the first copies it makes.
export const CopyFactsSchema = z.strictObject({
  quantity: z.number().int().min(1).max(MAX_QUANTITY).optional(),
  condition: z.enum(ITEM_CONDITIONS).nullable().optional(),
  purchasePriceCents: z.number().int().min(0).max(MAX_PRICE_CENTS).nullable().optional(),
  purchaseCurrency: z.string().length(CURRENCY_LENGTH).regex(CURRENCY_PATTERN).optional(),
  purchasedAt: IsoDateSchema.nullable().optional(),
  notes: z.string().trim().max(ITEM_NOTES_MAX_LENGTH).nullable().optional(),
  tagIds: z.array(IdSchema).max(MAX_TAGS_PER_ITEM).optional(),
});

export type CopyFacts = z.infer<typeof CopyFactsSchema>;
