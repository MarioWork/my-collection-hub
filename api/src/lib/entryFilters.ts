// The Prisma `where`, `orderBy` and `select` pieces of a section's list of entries, for what every section shares
// (name, category, collections, tags, images, and the relevance and category sorts). A section's repository adds its
// own fields: `sectionWordConditions` for what one search word may also hit (a statue's maker), its own filters next
// to the result, and its own sorts through `entryListParts`; `readEntryListPage` then reads one page. Funko keeps its
// raw-SQL list, with the same filters and sorts.
import type { Prisma } from '../generated/prisma/client.ts';
import { containsText, escapeLike } from './likePatterns.ts';
import { toOrderDirection, toSkipTake, type PaginationQuery, type SortDirection } from './pagination.ts';
import { prisma } from './prisma.ts';
import type { Section } from './sections.ts';

const WORD_SEPARATOR = /\s+/;

// The tie-breakers after any sort, so pages never shuffle.
export const NAME_ORDER = { name: 'asc' } as const;
export const ID_ORDER = { id: 'asc' } as const;

// A category, maker, scale, author, series or platform an entry points at: its id and name.
export const NAMED_SELECT = { select: { id: true, name: true } } as const;
export type NamedRow = { id: number; name: string };

// One column of a section's details row, sorted with the entries that have no value last in both directions.
export type NullsLastOrder = { sort: Prisma.SortOrder; nulls: 'last' };

export const ENTRY_SORT_KEYS = ['RELEVANCE', 'NAME', 'CREATION_DATE', 'CATEGORY'] as const;
export type EntrySortKey = (typeof ENTRY_SORT_KEYS)[number];

// The shared part of a list query (see EntryListQuerySchema in modules/entries/entries.type.ts).
export type EntryListFilters = {
  section: Section;
  q?: string | undefined;
  categoryId?: number[] | undefined;
  collectionId?: number[] | undefined;
  tagId?: number[] | undefined;
  // false: none of its copies carries a tag; true: at least one does.
  hasTags?: boolean | undefined;
  hasImages?: boolean | undefined;
};

// What one search word may hit in a section's own details, beyond the shared fields.
export type SectionWordConditions = (word: string) => Prisma.EntryWhereInput[];

// One slice of a list, read in turn: the entries it holds and their order inside it. Most sorts are one part; the
// relevance sort is three (exact name, a name starting with the search, the rest) and the category sort two (with a
// category, then without), because Prisma can neither order by an expression nor put an empty relation last.
export type EntryListPart = { where: Prisma.EntryWhereInput; orderBy: Prisma.EntryOrderByWithRelationInput[] };

// What `readEntryListPage` asks the section's repository for: one part's slice of the page.
export type EntryPageRead = EntryListPart & { skip: number; take: number };

// What a section's list request says about its order.
export type EntryListSort<DetailField extends string> = {
  sorting_fields?: EntrySortKey | DetailField | undefined;
  direction: SortDirection;
  q?: string | undefined;
};

// A section's own sort: its details column, ordered with the empty values last.
export type DetailOrder<DetailField extends string> = (
  field: DetailField,
  order: NullsLastOrder,
) => Prisma.EntryOrderByWithRelationInput;

const NO_FILTER: Prisma.EntryWhereInput = {};
const HAS_TAGGED_COPY: Prisma.EntryWhereInput = { collectionItems: { some: { itemTags: { some: {} } } } };
const HAS_IMAGE: Prisma.EntryWhereInput = { images: { some: {} } };
const HAS_CATEGORY: Prisma.EntryWhereInput = { categoryId: { not: null } };
const NO_CATEGORY: Prisma.EntryWhereInput = { categoryId: null };
const BY_NAME: Prisma.EntryOrderByWithRelationInput[] = [NAME_ORDER, ID_ORDER];

const COLUMN_SORT_FIELDS = {
  NAME: 'name',
  CREATION_DATE: 'createdAt',
} as const satisfies Partial<Record<EntrySortKey, keyof Prisma.EntryOrderByWithRelationInput>>;

type ColumnSortKey = keyof typeof COLUMN_SORT_FIELDS;

function isEntrySortKey(field: string): field is EntrySortKey {
  return (ENTRY_SORT_KEYS as readonly string[]).includes(field);
}

export function splitSearchWords(query: string | undefined): string[] {
  if (!query) return [];

  return query.split(WORD_SEPARATOR).filter((word) => word.length > 0);
}

function inCollectionNamed(word: string): Prisma.EntryWhereInput {
  return { collectionItems: { some: { collection: { name: containsText(word) } } } };
}

function taggedWith(word: string): Prisma.EntryWhereInput {
  return { collectionItems: { some: { itemTags: { some: { tag: { name: containsText(word) } } } } } };
}

// One word must hit at least one field: the shared ones, or one the section adds.
function wordFilter(word: string, sectionWordConditions: SectionWordConditions): Prisma.EntryWhereInput {
  return {
    OR: [
      { name: containsText(word) },
      { category: { name: containsText(word) } },
      inCollectionNamed(word),
      taggedWith(word),
      ...sectionWordConditions(word),
    ],
  };
}

function idFilters({ categoryId, collectionId, tagId }: EntryListFilters): Prisma.EntryWhereInput[] {
  const filters: Prisma.EntryWhereInput[] = [];

  if (categoryId) filters.push({ categoryId: { in: categoryId } });
  if (collectionId) filters.push({ collectionItems: { some: { collectionId: { in: collectionId } } } });
  if (tagId) filters.push({ collectionItems: { some: { itemTags: { some: { tagId: { in: tagId } } } } } });

  return filters;
}

function presentOrNot(isPresent: boolean, condition: Prisma.EntryWhereInput): Prisma.EntryWhereInput {
  return isPresent ? condition : { NOT: condition };
}

// The "what's missing" filters: a tag on any of its copies, an image.
function presenceFilters({ hasTags, hasImages }: EntryListFilters): Prisma.EntryWhereInput[] {
  const filters: Prisma.EntryWhereInput[] = [];

  if (hasTags !== undefined) filters.push(presentOrNot(hasTags, HAS_TAGGED_COPY));
  if (hasImages !== undefined) filters.push(presentOrNot(hasImages, HAS_IMAGE));

  return filters;
}

// Every word of `q` must match somewhere, every id and presence filter must hold, and the entry is in the section.
export function entryListWhere(
  filters: EntryListFilters,
  sectionWordConditions: SectionWordConditions,
): Prisma.EntryWhereInput {
  const wordFilters = splitSearchWords(filters.q).map((word) => wordFilter(word, sectionWordConditions));

  return { section: filters.section, AND: [...wordFilters, ...idFilters(filters), ...presenceFilters(filters)] };
}

// The sort a list uses when the request names none: the best match while searching, the name otherwise.
export function defaultSortField(query: string | undefined): EntrySortKey {
  return splitSearchWords(query).length > 0 ? 'RELEVANCE' : 'NAME';
}

// Exact name first, then a name that starts with the search, then the rest; each by name. Descending turns the
// tiers, never the names inside them. With no search, by name.
function relevanceParts(query: string | undefined, direction: SortDirection): EntryListPart[] {
  const search = query?.trim() ?? '';

  if (search.length === 0) return [{ where: NO_FILTER, orderBy: BY_NAME }];

  // Prisma runs both as ILIKE without escaping (verified on Prisma 7), so `%` and `_` in the search are escaped.
  const escaped = escapeLike(search);
  const exactName: Prisma.EntryWhereInput = { name: { equals: escaped, mode: 'insensitive' } };
  const namePrefix: Prisma.EntryWhereInput = { name: { startsWith: escaped, mode: 'insensitive' } };
  const tiers = [exactName, { AND: [namePrefix, { NOT: exactName }] }, { NOT: namePrefix }];
  const ordered = direction === 'DESC' ? tiers.reverse() : tiers;

  return ordered.map((where) => ({ where, orderBy: BY_NAME }));
}

// By the category's name, the entries with no category last in both directions.
function categoryParts(direction: SortDirection): EntryListPart[] {
  const byCategory = { category: { name: toOrderDirection(direction) } };

  return [
    { where: HAS_CATEGORY, orderBy: [byCategory, ...BY_NAME] },
    { where: NO_CATEGORY, orderBy: BY_NAME },
  ];
}

function columnParts(field: ColumnSortKey, direction: SortDirection): EntryListPart[] {
  return [{ where: NO_FILTER, orderBy: [{ [COLUMN_SORT_FIELDS[field]]: toOrderDirection(direction) }, ID_ORDER] }];
}

const SHARED_PARTS: Record<EntrySortKey, (direction: SortDirection, query: string | undefined) => EntryListPart[]> = {
  RELEVANCE: (direction, query) => relevanceParts(query, direction),
  NAME: (direction) => columnParts('NAME', direction),
  CREATION_DATE: (direction) => columnParts('CREATION_DATE', direction),
  CATEGORY: (direction) => categoryParts(direction),
};

// The parts a section's list reads, in order. The shared sorts are defined here; a section that sorts by its own
// columns too (a set's number, a title's year) passes `detailOrder` for them: by the value (empty values last either
// way), then the name, then the id.
export function entryListParts<DetailField extends string = never>(
  { sorting_fields, direction, q }: EntryListSort<DetailField>,
  detailOrder?: DetailOrder<DetailField>,
): EntryListPart[] {
  const field = sorting_fields ?? defaultSortField(q);

  if (isEntrySortKey(field)) return SHARED_PARTS[field](direction, q);

  if (!detailOrder) throw new Error(`No order for the sort field ${field}`);

  const order: NullsLastOrder = { sort: toOrderDirection(direction), nulls: 'last' };

  return [{ where: NO_FILTER, orderBy: [detailOrder(field, order), ...BY_NAME] }];
}

// Each part's slice of the page: what the page skips comes off the first parts, what it shows from the next.
function partReads(parts: EntryListPart[], counts: number[], page: PaginationQuery): EntryPageRead[] {
  let { skip, take } = toSkipTake(page);
  const reads: EntryPageRead[] = [];

  for (const [index, part] of parts.entries()) {
    const count = counts[index] ?? 0;
    const partTake = Math.min(Math.max(count - skip, 0), take);

    if (partTake > 0) reads.push({ ...part, skip, take: partTake });

    skip = Math.max(skip - count, 0);
    take -= partTake;
  }

  return reads;
}

// One page of a section's list: the entries matching `where`, in the parts' order, and how many match in all.
// `findMany` is the section's own read (its `select`), handed each part's filter, order and slice.
export async function readEntryListPage<Row>(
  where: Prisma.EntryWhereInput,
  parts: EntryListPart[],
  page: PaginationQuery,
  findMany: (read: EntryPageRead) => Prisma.PrismaPromise<Row[]>,
): Promise<{ data: Row[]; totalResultNumber: number }> {
  const withPart = (part: EntryListPart): Prisma.EntryWhereInput => ({ AND: [where, part.where] });

  const counts = await prisma.$transaction(parts.map((part) => prisma.entry.count({ where: withPart(part) })));
  const reads = partReads(parts, counts, page);
  const slices = await prisma.$transaction(reads.map((read) => findMany({ ...read, where: withPart(read) })));

  return { data: slices.flat(), totalResultNumber: counts.reduce((total, count) => total + count, 0) };
}
