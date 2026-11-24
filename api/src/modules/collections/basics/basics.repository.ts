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
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.CollectionSelect;

// How a delete went: done (with the entries it took along), no such collection, or refused and rolled back because
// an entry would be left with no copy.
export type CollectionDeleteResult =
  { status: 'DELETED'; deletedEntryIds: number[] } | { status: 'NOT_FOUND' } | { status: 'LEFT_WITHOUT_COPY' };

const NOT_DELETED: CollectionDeleteResult = { status: 'NOT_FOUND' };

// Thrown inside the delete's transaction only to roll it back.
class LeftWithoutCopy extends Error {}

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

  // The collection (its items cascade), then those of `entryIds` it left with no copy (their details and image rows
  // cascade), all or nothing. An entry that still has a copy elsewhere stays. Should any other entry be left with no
  // copy (a copy removed elsewhere meanwhile), nothing is deleted: LEFT_WITHOUT_COPY.
  delete: async (id: number, entryIds: number[]): Promise<CollectionDeleteResult> => {
    try {
      return await prisma.$transaction(async (tx) => {
        const items = await tx.collectionItem.findMany({ where: { collectionId: id }, select: { entryId: true } });
        const write = await tx.collection.deleteMany({ where: { id } });

        if (write.count === 0) return NOT_DELETED;

        const withoutCopy = await tx.entry.findMany({
          where: { id: { in: items.map((item) => item.entryId) }, collectionItems: { none: {} } },
          select: { id: true },
        });
        const withoutCopyIds = withoutCopy.map((entry) => entry.id);
        const allowed = new Set(entryIds);

        if (withoutCopyIds.some((entryId) => !allowed.has(entryId))) throw new LeftWithoutCopy();

        await tx.entry.deleteMany({ where: { id: { in: withoutCopyIds } } });

        return { status: 'DELETED', deletedEntryIds: withoutCopyIds };
      });
    } catch (error) {
      if (error instanceof LeftWithoutCopy) return { status: 'LEFT_WITHOUT_COPY' };

      throw error;
    }
  },
};
