import { escapeLike, ilikeContains } from '../../../lib/likePatterns.ts';
import { allOf, anyOf, FUNKO_ROWS, inList, numberSortKey, sortDirection } from '../../../lib/sqlFragments.ts';
import { Prisma } from '../../../generated/prisma/client.ts';
import { toSkipTake } from '../../../lib/pagination.ts';
import { ID_SELECT, prisma, reloadIfUpdated } from '../../../lib/prisma.ts';
import { z } from 'zod';
import {
  FUNKO_ENTRY_WHERE,
  FUNKO_SECTION,
  FUNKO_SELECT,
  findRow,
  groupByFunkoId,
  toRow,
  toRows,
} from '../funkos.repository.ts';
import { FUNKO_TYPES, type FunkoIdentity, type FunkoRow } from '../funkos.type.ts';
import {
  FUNKO_MATCH_FIELDS,
  type CreateFunko,
  type FunkoMatchField,
  type FunkoSortField,
  type ListFunkosQuery,
  type UpdateFunko,
} from './basics.schema.ts';

const PRIMARY_IMAGE_SELECT = {
  entryId: true,
  fileKey: true,
  placeholder: true,
  width: true,
  height: true,
} as const satisfies Prisma.EntryImageSelect;

// A new row: what the body says.
export type NewFunko = CreateFunko;

// A write splits in two: the shared entry columns and the funko-only details.
type EntryFields = Pick<UpdateFunko, 'name' | 'categoryId'>;
type DetailFields = Omit<UpdateFunko, keyof EntryFields>;

function splitFields({ name, categoryId, ...details }: UpdateFunko): { entry: EntryFields; details: DetailFields } {
  return { entry: { name, categoryId }, details };
}

// A list row also says which fields the search words hit (null when there was no search), so the UI can say
// "matched by tag". The words' SQL conditions decide it, the same ones that filter the list.
export type ListedFunkoRow = FunkoRow & { matchedOn: FunkoMatchField[] | null };

// `$queryRaw`'s type is only an assertion: the rows are parsed, so a column that drifts from it fails right here,
// with the column's name, instead of later in the response schema.
const ListedFunkoRowSchema = z.object({
  id: z.number(),
  name: z.string(),
  number: z.string(),
  type: z.enum(FUNKO_TYPES),
  isChase: z.boolean(),
  exclusive: z.string(),
  barcode: z.string().nullable(),
  categoryId: z.number(),
  categoryName: z.string(),
  seriesId: z.number(),
  seriesName: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  matchedOn: z.array(z.enum(FUNKO_MATCH_FIELDS)).nullable(),
}) satisfies z.ZodType<ListedFunkoRow>;

const CountRowSchema = z.object({ total: z.number() });

type SelectedPrimaryImage = Prisma.EntryImageGetPayload<{ select: typeof PRIMARY_IMAGE_SELECT }>;

export type PrimaryImageRow = Omit<SelectedPrimaryImage, 'entryId'> & { funkoId: number };

const ONLY_DIGITS = /^\d+$/;
const LEADING_HASH = /^#/;
const WORD_SEPARATOR = /\s+/;

// The list is raw SQL: Prisma cannot sort by relevance or by a number's numeric value. `f` is the funko, `c` its
// category and `s` its series.
const SORT_FIELD_MAP: Record<Exclude<FunkoSortField, 'RELEVANCE'>, Prisma.Sql> = {
  NAME: Prisma.sql`f.name`,
  NUMBER: numberSortKey(Prisma.sql`f.number`),
  CREATION_DATE: Prisma.sql`f.created_at`,
  CATEGORY: Prisma.sql`c.name`,
  SERIES: Prisma.sql`s.name`,
};

function categoryNameMatches(text: string): Prisma.Sql {
  return Prisma.sql`exists (
    select 1 from categories mc where mc.id = f.category_id and ${ilikeContains(Prisma.sql`mc.name`, text)}
  )`;
}

function seriesNameMatches(text: string): Prisma.Sql {
  return Prisma.sql`exists (
    select 1 from series ms where ms.id = f.series_id and ${ilikeContains(Prisma.sql`ms.name`, text)}
  )`;
}

// The `from` of every subquery that looks at items: the items `mi`, each with its collection `mc`.
const ITEMS_WITH_COLLECTION = Prisma.sql`collection_items mi join collections mc on mc.id = mi.collection_id`;

// `condition` may use `mt` (the tag) and `mit` (the item-tag link).
function tagMatches(condition: Prisma.Sql): Prisma.Sql {
  return Prisma.sql`exists (
    select 1
    from ${ITEMS_WITH_COLLECTION}
    join collection_item_tags mit on mit.collection_item_id = mi.id
    join tags mt on mt.id = mit.tag_id
    where mi.entry_id = f.id and ${condition}
  )`;
}

// `condition` may use `mc` (the collection) and `mi` (the item).
function collectionMatches(condition: Prisma.Sql): Prisma.Sql {
  return Prisma.sql`exists (select 1 from ${ITEMS_WITH_COLLECTION} where mi.entry_id = f.id and ${condition})`;
}

function inAnyCollection(collectionIds: number[]): Prisma.Sql {
  return collectionMatches(inList(Prisma.sql`mi.collection_id`, collectionIds));
}

type FieldConditions = Record<FunkoMatchField, Prisma.Sql | undefined>;

// What one free-text word means for each field: the single place a search field is defined.
function wordConditions(word: string): FieldConditions {
  const isNumeric = ONLY_DIGITS.test(word);
  const numberWord = word.replace(LEADING_HASH, '');

  return {
    ID: isNumeric ? Prisma.sql`f.id = ${Number(word)}` : undefined,
    NAME: ilikeContains(Prisma.sql`f.name`, word),
    NUMBER: numberWord.length > 0 ? ilikeContains(Prisma.sql`f.number`, numberWord) : undefined,
    BARCODE: ilikeContains(Prisma.sql`f.barcode`, word),
    EXCLUSIVE: ilikeContains(Prisma.sql`f.exclusive`, word),
    CATEGORY: categoryNameMatches(word),
    SERIES: seriesNameMatches(word),
    TAG: tagMatches(ilikeContains(Prisma.sql`mt.name`, word)),
    COLLECTION: collectionMatches(ilikeContains(Prisma.sql`mc.name`, word)),
  };
}

// One free-text word must hit at least one field.
function wordFilter(word: string): Prisma.Sql {
  return anyOf(Object.values(wordConditions(word)));
}

// The fields any of the words hit, in FUNKO_MATCH_FIELDS order; null when there are no words.
function matchedOnColumn(words: string[]): Prisma.Sql {
  if (words.length === 0) return Prisma.sql`null::text[]`;

  const conditionsPerWord = words.map((word) => wordConditions(word));
  const fieldCases = FUNKO_MATCH_FIELDS.map((field) => {
    const anyWordHits = anyOf(conditionsPerWord.map((conditions) => conditions[field]));

    return Prisma.sql`case when ${anyWordHits} then ${field}::text end`;
  });

  return Prisma.sql`array_remove(array[${Prisma.join(fieldCases)}]::text[], null)`;
}

function splitSearchWords(query: string | undefined): string[] {
  if (!query) return [];

  return query.split(WORD_SEPARATOR).filter((word) => word.length > 0);
}

function existsOrNot(isPresent: boolean, subquery: Prisma.Sql): Prisma.Sql {
  return isPresent ? Prisma.sql`exists (${subquery})` : Prisma.sql`not exists (${subquery})`;
}

function hasCollectionsFilterFor(hasCollections: boolean): Prisma.Sql {
  return existsOrNot(hasCollections, Prisma.sql`select 1 from ${ITEMS_WITH_COLLECTION} where mi.entry_id = f.id`);
}

// A tag sits on an item, so "has tags" means any of the funko's items carries one.
function hasTagsFilterFor(hasTags: boolean): Prisma.Sql {
  return existsOrNot(
    hasTags,
    Prisma.sql`select 1
      from ${ITEMS_WITH_COLLECTION}
      join collection_item_tags mit on mit.collection_item_id = mi.id
      where mi.entry_id = f.id`,
  );
}

function hasImagesFilterFor(hasImages: boolean): Prisma.Sql {
  return existsOrNot(hasImages, Prisma.sql`select 1 from entry_images mf where mf.entry_id = f.id`);
}

function notInCollections(collectionIds: number[]): Prisma.Sql {
  return Prisma.sql`not ${inAnyCollection(collectionIds)}`;
}

// Each named param narrows one field; every word of `q` must match somewhere. All of it is ANDed.
function buildListFilter(query: ListFunkosQuery): Prisma.Sql {
  const wordFilters = splitSearchWords(query.q).map((word) => wordFilter(word));

  return allOf([
    ...wordFilters,
    query.name ? ilikeContains(Prisma.sql`f.name`, query.name) : undefined,
    query.number ? Prisma.sql`f.number = ${query.number.replace(LEADING_HASH, '')}` : undefined,
    query.barcode ? Prisma.sql`f.barcode = ${query.barcode}` : undefined,
    query.exclusive ? ilikeContains(Prisma.sql`f.exclusive`, query.exclusive) : undefined,
    query.type ? Prisma.sql`f.type = ${query.type}::funko_type` : undefined,
    query.isChase === undefined ? undefined : Prisma.sql`f.is_chase = ${query.isChase}`,
    query.categoryId ? inList(Prisma.sql`f.category_id`, query.categoryId) : undefined,
    query.category ? categoryNameMatches(query.category) : undefined,
    query.seriesId ? inList(Prisma.sql`f.series_id`, query.seriesId) : undefined,
    query.series ? seriesNameMatches(query.series) : undefined,
    query.tagId ? tagMatches(inList(Prisma.sql`mit.tag_id`, query.tagId)) : undefined,
    query.tag ? tagMatches(ilikeContains(Prisma.sql`mt.name`, query.tag)) : undefined,
    query.collectionId ? inAnyCollection(query.collectionId) : undefined,
    query.collection ? collectionMatches(ilikeContains(Prisma.sql`mc.name`, query.collection)) : undefined,
    query.notInCollectionId ? notInCollections(query.notInCollectionId) : undefined,
    query.hasCollections === undefined ? undefined : hasCollectionsFilterFor(query.hasCollections),
    query.hasTags === undefined ? undefined : hasTagsFilterFor(query.hasTags),
    query.hasImages === undefined ? undefined : hasImagesFilterFor(query.hasImages),
  ]);
}

// Exact name first, then a name that starts with the query, then everything else.
function relevanceOrder(query: string): Prisma.Sql {
  const lowered = query.toLowerCase();
  const prefix = `${escapeLike(lowered)}%`;

  return Prisma.sql`case when lower(f.name) = ${lowered} then 0 when lower(f.name) like ${prefix} then 1 else 2 end`;
}

function buildOrderBy(query: ListFunkosQuery): Prisma.Sql {
  const direction = sortDirection(query.direction);
  const hasSearch = splitSearchWords(query.q).length > 0;
  const sortField = query.sorting_fields ?? (hasSearch ? 'RELEVANCE' : 'NAME');

  if (sortField === 'RELEVANCE') {
    const relevance = hasSearch ? [Prisma.sql`${relevanceOrder(query.q ?? '')} ${direction}`] : [];

    return Prisma.join([...relevance, Prisma.sql`f.name asc`, Prisma.sql`f.id asc`]);
  }

  return Prisma.join([
    Prisma.sql`${SORT_FIELD_MAP[sortField]} ${direction}`,
    Prisma.sql`f.number asc`,
    Prisma.sql`f.id asc`,
  ]);
}

export const basicsRepository = {
  findManyByIds: async (ids: number[]): Promise<FunkoRow[]> => {
    if (ids.length === 0) return [];

    const funkos = await prisma.entry.findMany({
      where: { id: { in: ids }, ...FUNKO_ENTRY_WHERE },
      select: FUNKO_SELECT,
    });

    return toRows(funkos);
  },

  findByBarcode: (barcode: string): Promise<FunkoRow | undefined> => findRow({ funkoDetails: { is: { barcode } } }),

  findIdByBarcode: async (barcode: string) =>
    (await prisma.entry.findFirst({
      where: { section: FUNKO_SECTION, funkoDetails: { is: { barcode } } },
      select: ID_SELECT,
    })) ?? undefined,

  findIdByIdentity: async ({ categoryId, name, number, isChase, exclusive }: FunkoIdentity) =>
    (await prisma.entry.findFirst({
      where: { section: FUNKO_SECTION, categoryId, name, funkoDetails: { is: { number, isChase, exclusive } } },
      select: ID_SELECT,
    })) ?? undefined,

  list: async (query: ListFunkosQuery): Promise<{ data: ListedFunkoRow[]; totalResultNumber: number }> => {
    const filter = buildListFilter(query);
    const { skip, take } = toSkipTake(query);

    const [rows, totals] = await prisma.$transaction([
      prisma.$queryRaw<unknown[]>`
        select
          f.id,
          f.name,
          f.number,
          f.type::text as type,
          f.is_chase as "isChase",
          f.exclusive,
          f.barcode,
          f.category_id as "categoryId",
          c.name as "categoryName",
          f.series_id as "seriesId",
          s.name as "seriesName",
          f.created_at as "createdAt",
          f.updated_at as "updatedAt",
          ${matchedOnColumn(splitSearchWords(query.q))} as "matchedOn"
        from ${FUNKO_ROWS} f
        join categories c on c.id = f.category_id
        join series s on s.id = f.series_id
        where ${filter}
        order by ${buildOrderBy(query)}
        limit ${take} offset ${skip}`,
      prisma.$queryRaw<unknown[]>`select count(*)::int as total from ${FUNKO_ROWS} f where ${filter}`,
    ]);
    const [total] = z.array(CountRowSchema).parse(totals);

    return { data: z.array(ListedFunkoRowSchema).parse(rows), totalResultNumber: total?.total ?? 0 };
  },

  // The lowest-positioned image of each funko in the page, one query for the whole page.
  primaryImagesByFunkoIds: async (funkoIds: number[]): Promise<Map<number, PrimaryImageRow>> => {
    if (funkoIds.length === 0) return new Map();

    const images = await prisma.entryImage.findMany({
      where: { entryId: { in: funkoIds } },
      select: PRIMARY_IMAGE_SELECT,
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    });
    const grouped = groupByFunkoId(images.map(({ entryId, ...image }) => ({ funkoId: entryId, ...image })));

    return new Map([...grouped].flatMap(([funkoId, rows]) => (rows[0] ? [[funkoId, rows[0]]] : [])));
  },

  // The entry and its details in one write.
  create: async ({ name, categoryId, ...details }: NewFunko): Promise<FunkoRow> => {
    const created = await prisma.entry.create({
      data: { section: FUNKO_SECTION, name, categoryId, funkoDetails: { create: details } },
      select: FUNKO_SELECT,
    });
    const row = toRow(created);

    if (!row) throw new Error('A funko was created without its details');

    return row;
  },

  // Both rows in one transaction. The entry's `updatedAt` moves even when only details change: it is the funko's.
  update: async (id: number, data: UpdateFunko): Promise<FunkoRow | undefined> => {
    const { entry, details } = splitFields(data);

    const write = await prisma.$transaction(async (tx) => {
      const entryWrite = await tx.entry.updateMany({
        where: { id, ...FUNKO_ENTRY_WHERE },
        data: { ...entry, updatedAt: new Date() },
      });

      if (entryWrite.count > 0) await tx.funkoDetails.updateMany({ where: { entryId: id }, data: details });

      return entryWrite;
    });

    return reloadIfUpdated(write, () => findRow({ id }));
  },
};
