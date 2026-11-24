// The Prisma `where`, `orderBy` and `select` pieces of a section's list of entries, for what every section shares
// (name, category, collections, tags). A section's repository adds its own fields: `sectionWordConditions` for what
// one search word may also hit (a statue's maker), its own filters next to the result, and its own sorts through
// `sectionListOrderBy`. Funko keeps its raw-SQL list.
import type { Prisma } from '../generated/prisma/client.ts';
import { containsText } from './likePatterns.ts';
import { toOrderDirection, type SortDirection } from './pagination.ts';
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

export type EntrySortKey = 'NAME' | 'CREATION_DATE';

// The shared part of a list query (see EntryListQuerySchema in modules/entries/entries.type.ts).
export type EntryListFilters = {
  section: Section;
  q?: string | undefined;
  categoryId?: number[] | undefined;
  collectionId?: number[] | undefined;
  tagId?: number[] | undefined;
};

// What one search word may hit in a section's own details, beyond the shared fields.
export type SectionWordConditions = (word: string) => Prisma.EntryWhereInput[];

const SORT_FIELD_MAP: Record<EntrySortKey, keyof Prisma.EntryOrderByWithRelationInput> = {
  NAME: 'name',
  CREATION_DATE: 'createdAt',
};

function isEntrySortKey(field: string): field is EntrySortKey {
  return Object.hasOwn(SORT_FIELD_MAP, field);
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

// Every word of `q` must match somewhere, every id filter must hold, and the entry is in the section.
export function entryListWhere(
  filters: EntryListFilters,
  sectionWordConditions: SectionWordConditions,
): Prisma.EntryWhereInput {
  const wordFilters = splitSearchWords(filters.q).map((word) => wordFilter(word, sectionWordConditions));

  return { section: filters.section, AND: [...wordFilters, ...idFilters(filters)] };
}

export function entryListOrderBy(
  sortField: EntrySortKey,
  direction: SortDirection,
): Prisma.EntryOrderByWithRelationInput[] {
  return [{ [SORT_FIELD_MAP[sortField]]: toOrderDirection(direction) }, ID_ORDER];
}

// The order of a section that sorts by its own columns too (a set's number, a title's year). The shared sorts go
// through `entryListOrderBy`; a detail sort is the section's `detailOrder` for that field (empty values last either
// way), then the name, then the id.
export function sectionListOrderBy<DetailField extends string>(
  field: EntrySortKey | DetailField,
  direction: SortDirection,
  detailOrder: (field: DetailField, order: NullsLastOrder) => Prisma.EntryOrderByWithRelationInput,
): Prisma.EntryOrderByWithRelationInput[] {
  if (isEntrySortKey(field)) return entryListOrderBy(field, direction);

  const order: NullsLastOrder = { sort: toOrderDirection(direction), nulls: 'last' };

  return [detailOrder(field, order), NAME_ORDER, ID_ORDER];
}
