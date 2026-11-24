// The database side of "an entry only exists while it has a copy" (ADR 0005), shared by every repository that adds
// or removes copies: a new entry's first copies, which entries have their only copy in a collection, and the row
// lock that keeps two removals of an entry's last two copies from both going through.
import { Prisma } from '../generated/prisma/client.ts';
import type { DbExecutor } from './prisma.ts';

// What each first copy holds besides its collection (quantity, condition, price, notes...) and its tags.
export type FirstCopyFacts = Omit<Prisma.CollectionItemCreateWithoutEntryInput, 'collection' | 'itemTags'> & {
  tagIds?: number[] | undefined;
};

// One item per collection, each with the same facts and tags, written in the same `entry.create` as the entry and
// its details, so they land together or not at all. Every section's repository passes this as the entry's
// `collectionItems`.
export function firstCopiesCreate(
  collectionIds: number[],
  copies: FirstCopyFacts = {},
): Prisma.CollectionItemCreateNestedManyWithoutEntryInput {
  const { tagIds = [], ...facts } = copies;
  const uniqueIds = [...new Set(collectionIds)];
  const itemTags = { create: [...new Set(tagIds)].map((tagId) => ({ tag: { connect: { id: tagId } } })) };

  return {
    create: uniqueIds.map((collectionId) => ({ ...facts, collection: { connect: { id: collectionId } }, itemTags })),
  };
}

// The entries whose only copy is in that collection (an entry has at most one item per collection).
export function onlyCopyInWhere(collectionId: number): Prisma.EntryWhereInput {
  return { collectionItems: { some: { collectionId }, none: { collectionId: { not: collectionId } } } };
}

// Locks those entries' rows until the transaction ends, in id order so two transactions never deadlock. Under
// Postgres's default isolation two removals of an entry's last two copies would each still see the other copy; with
// the lock the second waits for the first, then sees it gone.
export async function lockEntries(tx: DbExecutor, entryIds: number[]): Promise<void> {
  if (entryIds.length === 0) return;

  await tx.$queryRaw`select id from entries where id in (${Prisma.join(entryIds)}) order by id for update`;
}
