import { lockEntries, onlyCopyInWhere } from '../../../lib/entryCopies.ts';
import { containsText } from '../../../lib/likePatterns.ts';
import { Prisma } from '../../../generated/prisma/client.ts';
import { toOrderDirection, toSkipTake } from '../../../lib/pagination.ts';
import { prisma, reloadIfUpdated, type DbExecutor } from '../../../lib/prisma.ts';
import type { Section } from '../../../lib/sections.ts';
import type { CollectionSortField, CreateCollection, ListCollectionsQuery, UpdateCollection } from './basics.schema.ts';

const COLLECTION_SELECT = {
  id: true,
  section: true,
  name: true,
  notes: true,
  isDefault: true,
  isBuiltIn: true,
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.CollectionSelect;

// How a delete went: done (with the entries it took along), no such collection, or refused because an entry it was
// not allowed to delete would be left with no copy.
export type CollectionDeleteResult =
  { status: 'DELETED'; deletedEntryIds: number[] } | { status: 'NOT_FOUND' } | { status: 'LAST_COPIES' };

const NOT_DELETED: CollectionDeleteResult = { status: 'NOT_FOUND' };

const SORT_FIELD_MAP: Record<CollectionSortField, keyof Prisma.CollectionOrderByWithRelationInput> = {
  NAME: 'name',
  CREATION_DATE: 'createdAt',
};

type CollectionStats = { itemCount: number; totalQuantity: number; totalSpentCents: number };

type CollectionStatsRow = CollectionStats & { collectionId: number };

const EMPTY_STATS: CollectionStats = { itemCount: 0, totalQuantity: 0, totalSpentCents: 0 };

export type CollectionRow = Prisma.CollectionGetPayload<{ select: typeof COLLECTION_SELECT }> & CollectionStats;

// Prisma's aggregates cannot sum price × quantity, so the totals are one raw query for all the given collections.
// Postgres returns count/sum as bigint; `::int` turns them back into numbers (totals stay far below 2^31).
async function statsByCollectionIds(
  collectionIds: number[],
  executor: DbExecutor,
): Promise<Map<number, CollectionStats>> {
  if (collectionIds.length === 0) return new Map();

  const rows = await executor.$queryRaw<CollectionStatsRow[]>`
    select
      collection_id as "collectionId",
      count(*)::int as "itemCount",
      coalesce(sum(quantity), 0)::int as "totalQuantity",
      coalesce(sum(coalesce(purchase_price_cents, 0) * quantity), 0)::int as "totalSpentCents"
    from collection_items
    where collection_id in (${Prisma.join(collectionIds)})
    group by collection_id`;

  return new Map(rows.map(({ collectionId, ...stats }) => [collectionId, stats]));
}

async function withStats(
  collections: Prisma.CollectionGetPayload<{ select: typeof COLLECTION_SELECT }>[],
  executor: DbExecutor,
): Promise<CollectionRow[]> {
  const stats = await statsByCollectionIds(
    collections.map((collection) => collection.id),
    executor,
  );

  return collections.map((collection) => ({ ...collection, ...(stats.get(collection.id) ?? EMPTY_STATS) }));
}

async function findById(id: number, executor: DbExecutor = prisma): Promise<CollectionRow | undefined> {
  const collection = await executor.collection.findUnique({ where: { id }, select: COLLECTION_SELECT });

  if (!collection) return undefined;

  const [row] = await withStats([collection], executor);

  return row;
}

function buildListFilter({ section, name }: ListCollectionsQuery): Prisma.CollectionWhereInput {
  return name ? { section, name: containsText(name) } : { section };
}

// Each section has its own default, so only that section's flag moves.
async function clearDefault(section: Section, executor: DbExecutor): Promise<void> {
  await executor.collection.updateMany({ where: { section, isDefault: true }, data: { isDefault: false } });
}

export const basicsRepository = {
  findById,

  list: async (query: ListCollectionsQuery) => {
    const where = buildListFilter(query);
    const direction = toOrderDirection(query.direction);
    const sortField = SORT_FIELD_MAP[query.sorting_fields];

    const [collections, totalResultNumber] = await prisma.$transaction([
      prisma.collection.findMany({
        where,
        select: COLLECTION_SELECT,
        orderBy: [{ [sortField]: direction }, { id: 'asc' }],
        ...toSkipTake(query),
      }),
      prisma.collection.count({ where }),
    ]);

    return { data: await withStats(collections, prisma), totalResultNumber };
  },

  // Becoming the default clears the flag on every other collection of the section first, inside one transaction, so
  // the partial unique index (one default per section at most) holds.
  create: (data: CreateCollection): Promise<CollectionRow | undefined> =>
    prisma.$transaction(async (tx) => {
      if (data.isDefault) await clearDefault(data.section, tx);

      const created = await tx.collection.create({ data, select: COLLECTION_SELECT });

      return findById(created.id, tx);
    }),

  update: (id: number, section: Section, data: UpdateCollection): Promise<CollectionRow | undefined> =>
    prisma.$transaction(async (tx) => {
      if (data.isDefault) await clearDefault(section, tx);

      const write = await tx.collection.updateMany({ where: { id }, data });

      return reloadIfUpdated(write, () => findById(id, tx));
    }),

  // The collection (its items cascade) and the entries it held the only copy of, all or nothing, but only when each
  // of those is in `allowedEntryIds` (none unless the caller forced it): otherwise nothing is deleted, LAST_COPIES.
  // The collection's row is locked first, so no copy can be added or moved into it meanwhile (their foreign-key check
  // waits), then its entries', so no copy elsewhere can go (lockEntries).
  delete: (id: number, allowedEntryIds: number[]): Promise<CollectionDeleteResult> =>
    prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<{ id: number }[]>`select id from collections where id = ${id} for update`;

      if (locked.length === 0) return NOT_DELETED;

      const items = await tx.collectionItem.findMany({ where: { collectionId: id }, select: { entryId: true } });
      const entryIds = items.map((item) => item.entryId);

      await lockEntries(tx, entryIds);

      const lastCopies = await tx.entry.findMany({
        where: { id: { in: entryIds }, ...onlyCopyInWhere(id) },
        select: { id: true },
      });
      const lastCopyIds = lastCopies.map((entry) => entry.id);
      const allowed = new Set(allowedEntryIds);

      if (lastCopyIds.some((entryId) => !allowed.has(entryId))) return { status: 'LAST_COPIES' };

      await tx.collection.delete({ where: { id }, select: { id: true } });
      await tx.entry.deleteMany({ where: { id: { in: lastCopyIds } } });

      return { status: 'DELETED', deletedEntryIds: lastCopyIds };
    }),
};
