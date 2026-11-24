import { ilikeContains } from '../../../lib/likePatterns.ts';
import { allOf, inList, numberSortKey, sortDirection } from '../../../lib/sqlFragments.ts';
import { Prisma } from '../../../generated/prisma/client.ts';
import { toSkipTake } from '../../../lib/pagination.ts';
import { lockEntries, onlyCopyInWhere } from '../../../lib/entryCopies.ts';
import { ID_SELECT, prisma, reloadIfUpdated, type DbExecutor } from '../../../lib/prisma.ts';
import type { ItemListFilters, ItemSortField, UpdateCollectionItem } from './items.schema.ts';
import type { ItemCondition } from '../collections.type.ts';

const ITEM_SELECT = {
  id: true,
  collectionId: true,
  collection: { select: { name: true } },
  entryId: true,
  quantity: true,
  condition: true,
  purchasePriceCents: true,
  purchaseCurrency: true,
  purchasedAt: true,
  notes: true,
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.CollectionItemSelect;

const ITEM_TAG_SELECT = {
  collectionItemId: true,
  tag: { select: { id: true, name: true } },
} as const satisfies Prisma.CollectionItemTagSelect;

const NAMED_SELECT = { select: { id: true, name: true } } as const;

// Every section's details row of an entry; only its own section's is there.
const ENTRY_DETAILS_SELECT = {
  id: true,
  funkoDetails: { select: { number: true, type: true, isChase: true, exclusive: true, series: NAMED_SELECT } },
  statueDetails: { select: { maker: NAMED_SELECT, scale: NAMED_SELECT } },
  bookDetails: { select: { format: true, volumeNumber: true, author: NAMED_SELECT, series: NAMED_SELECT } },
  mediaDetails: { select: { type: true, format: true, year: true, platform: NAMED_SELECT } },
  legoDetails: { select: { setNumber: true, pieceCount: true, year: true } },
} as const satisfies Prisma.EntrySelect;

export type EntryDetailsRow = Prisma.EntryGetPayload<{ select: typeof ENTRY_DETAILS_SELECT }>;

export type ItemRow = {
  id: number;
  collectionId: number;
  collectionName: string;
  entryId: number;
  quantity: number;
  condition: ItemCondition | null;
  purchasePriceCents: number | null;
  purchaseCurrency: string;
  purchasedAt: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type TagRow = { id: number; name: string };

// How an item delete went; LAST_COPY deletes nothing.
export type ItemDeleteResult = 'DELETED' | 'NOT_FOUND' | 'LAST_COPY';

type ItemInsert = Omit<Prisma.CollectionItemUncheckedCreateInput, 'id' | 'createdAt' | 'updatedAt' | 'itemTags'>;
type ItemUpdate = Omit<UpdateCollectionItem, 'tagIds'>;

type CountRow = { total: number };

// The list is raw SQL: Prisma cannot sort by a funko number's numeric value. `i` is the item, `c` its collection,
// `e` its entry (any section), `d` the entry's funko details and `b` its book details (the two sections with a
// series; either is missing for any other section's entry).
const ITEMS_FROM = Prisma.sql`collection_items i
  join collections c on c.id = i.collection_id
  join entries e on e.id = i.entry_id
  left join funko_details d on d.entry_id = e.id
  left join book_details b on b.entry_id = e.id`;

const SORT_FIELD_MAP: Record<ItemSortField, Prisma.Sql> = {
  NAME: Prisma.sql`e.name`,
  NUMBER: numberSortKey(Prisma.sql`d.number`),
  CREATION_DATE: Prisma.sql`i.created_at`,
  UPDATE_DATE: Prisma.sql`i.updated_at`,
  PURCHASE_DATE: Prisma.sql`i.purchased_at`,
  PURCHASE_PRICE: Prisma.sql`i.purchase_price_cents`,
};

function hasAnyTag(tagIds: number[]): Prisma.Sql {
  return Prisma.sql`exists (
    select 1 from collection_item_tags t where t.collection_item_id = i.id and ${inList(Prisma.sql`t.tag_id`, tagIds)}
  )`;
}

// A funko's or a book's series.
function inSeries(seriesIds: number[]): Prisma.Sql {
  return Prisma.sql`(${inList(Prisma.sql`d.series_id`, seriesIds)} or ${inList(Prisma.sql`b.series_id`, seriesIds)})`;
}

function buildListFilter(query: ItemListFilters): Prisma.Sql {
  return allOf([
    inList(Prisma.sql`i.collection_id`, query.collectionId),
    query.name ? ilikeContains(Prisma.sql`e.name`, query.name) : undefined,
    query.entryId ? inList(Prisma.sql`i.entry_id`, query.entryId) : undefined,
    query.tagId ? hasAnyTag(query.tagId) : undefined,
    query.categoryId ? inList(Prisma.sql`e.category_id`, query.categoryId) : undefined,
    query.seriesId ? inSeries(query.seriesId) : undefined,
    query.condition ? Prisma.sql`i.condition = ${query.condition}::item_condition` : undefined,
    query.purchasedFrom ? Prisma.sql`i.purchased_at >= ${query.purchasedFrom}` : undefined,
    query.purchasedTo ? Prisma.sql`i.purchased_at <= ${query.purchasedTo}` : undefined,
  ]);
}

function toRow({ collection, ...item }: Prisma.CollectionItemGetPayload<{ select: typeof ITEM_SELECT }>): ItemRow {
  return { ...item, collectionName: collection.name };
}

async function findRow(where: Prisma.CollectionItemWhereInput, executor: DbExecutor): Promise<ItemRow | undefined> {
  const item = await executor.collectionItem.findFirst({ where, select: ITEM_SELECT });

  return item ? toRow(item) : undefined;
}

async function replaceTags(executor: DbExecutor, itemId: number, tagIds: number[]): Promise<void> {
  await executor.collectionItemTag.deleteMany({ where: { collectionItemId: itemId } });

  if (tagIds.length === 0) return;

  await executor.collectionItemTag.createMany({ data: tagIds.map((tagId) => ({ collectionItemId: itemId, tagId })) });
}

export const itemsRepository = {
  findById: (collectionId: number, itemId: number): Promise<ItemRow | undefined> =>
    findRow({ collectionId, id: itemId }, prisma),

  findIdByEntry: async (collectionId: number, entryId: number) =>
    (await prisma.collectionItem.findUnique({
      where: { collectionId_entryId: { collectionId, entryId } },
      select: ID_SELECT,
    })) ?? undefined,

  list: async (query: ItemListFilters) => {
    const filter = buildListFilter(query);
    const sortColumn = SORT_FIELD_MAP[query.sorting_fields];
    const { skip, take } = toSkipTake(query);

    const [data, totals] = await prisma.$transaction([
      prisma.$queryRaw<ItemRow[]>`
        select
          i.id,
          i.collection_id as "collectionId",
          c.name as "collectionName",
          i.entry_id as "entryId",
          i.quantity,
          i.condition::text as condition,
          i.purchase_price_cents as "purchasePriceCents",
          i.purchase_currency as "purchaseCurrency",
          i.purchased_at as "purchasedAt",
          i.notes,
          i.created_at as "createdAt",
          i.updated_at as "updatedAt"
        from ${ITEMS_FROM}
        where ${filter}
        order by ${sortColumn} ${sortDirection(query.direction)}, i.id asc
        limit ${take} offset ${skip}`,
      prisma.$queryRaw<CountRow[]>`
        select count(*)::int as total
        from ${ITEMS_FROM}
        where ${filter}`,
    ]);

    return { data, totalResultNumber: totals[0]?.total ?? 0 };
  },

  // Each entry's details rows, keyed by its id: a page's worth in one query.
  detailsByEntryIds: async (entryIds: number[]): Promise<Map<number, EntryDetailsRow>> => {
    if (entryIds.length === 0) return new Map();

    const rows = await prisma.entry.findMany({
      where: { id: { in: [...new Set(entryIds)] } },
      select: ENTRY_DETAILS_SELECT,
    });

    return new Map(rows.map((row) => [row.id, row]));
  },

  tagsByItemIds: async (itemIds: number[]): Promise<Map<number, TagRow[]>> => {
    if (itemIds.length === 0) return new Map();

    const rows = await prisma.collectionItemTag.findMany({
      where: { collectionItemId: { in: itemIds } },
      select: ITEM_TAG_SELECT,
      orderBy: { tag: { name: 'asc' } },
    });
    const grouped = new Map<number, TagRow[]>();

    for (const row of rows) {
      const bucket = grouped.get(row.collectionItemId) ?? [];

      bucket.push(row.tag);
      grouped.set(row.collectionItemId, bucket);
    }

    return grouped;
  },

  // Row and tags in one transaction: an item never appears with half its tags.
  create: (data: ItemInsert, tagIds: number[]): Promise<ItemRow | undefined> =>
    prisma.$transaction(async (tx) => {
      const created = await tx.collectionItem.create({ data, select: ID_SELECT });

      await replaceTags(tx, created.id, tagIds);

      return findRow({ id: created.id }, tx);
    }),

  update: (itemId: number, data: ItemUpdate, tagIds: number[] | undefined): Promise<ItemRow | undefined> =>
    prisma.$transaction(async (tx) => {
      const item = { id: itemId };
      const current = await findRow(item, tx);

      if (!current) return undefined;

      const hasFieldChanges = Object.keys(data).length > 0;

      if (hasFieldChanges) await tx.collectionItem.updateMany({ where: item, data });
      if (tagIds) await replaceTags(tx, itemId, tagIds);

      return findRow(item, tx);
    }),

  // Takes the same locks as a collection delete, in the same order (its collection, then its entry), so a forced
  // delete of the collection it leaves never counts it as still there, nor deletes its entry along with it.
  move: (
    fromCollectionId: number,
    itemId: number,
    entryId: number,
    toCollectionId: number,
  ): Promise<ItemRow | undefined> =>
    prisma.$transaction(async (tx) => {
      await tx.$queryRaw`select id from collections where id = ${fromCollectionId} for share`;
      await lockEntries(tx, [entryId]);

      const write = await tx.collectionItem.updateMany({
        where: { id: itemId, collectionId: fromCollectionId },
        data: { collectionId: toCollectionId },
      });

      return reloadIfUpdated(write, () => findRow({ id: itemId }, tx));
    }),

  // Only while its entry has another copy (ADR 0005). The entry's row is locked first, so two removals of its last
  // two copies cannot both go through.
  delete: (collectionId: number, itemId: number): Promise<ItemDeleteResult> =>
    prisma.$transaction(async (tx) => {
      const item = await tx.collectionItem.findFirst({
        where: { collectionId, id: itemId },
        select: { entryId: true },
      });

      if (!item) return 'NOT_FOUND';

      await lockEntries(tx, [item.entryId]);

      const isLastCopy = (await tx.entry.count({ where: { id: item.entryId, ...onlyCopyInWhere(collectionId) } })) > 0;

      if (isLastCopy) return 'LAST_COPY';

      await tx.collectionItem.delete({ where: { id: itemId }, select: ID_SELECT });

      return 'DELETED';
    }),
};
