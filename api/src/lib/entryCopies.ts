// A new entry's first copies (ADR 0005: an entry only exists while it has one): one plain item per collection, written
// in the same `entry.create` as the entry and its details, so the three land together or not at all. Every section's
// repository passes this as the entry's `collectionItems`.
import type { Prisma } from '../generated/prisma/client.ts';

export function firstCopiesCreate(collectionIds: number[]): Prisma.CollectionItemCreateNestedManyWithoutEntryInput {
  const uniqueIds = [...new Set(collectionIds)];

  return { create: uniqueIds.map((collectionId) => ({ collection: { connect: { id: collectionId } } })) };
}
