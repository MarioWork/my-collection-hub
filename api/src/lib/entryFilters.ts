// The Prisma `where` and `orderBy` of a section's catalogue list, for what every section shares (name, category,
// collections, tags). A section's repository adds its own fields: `sectionWordConditions` for what one search word
// may also hit (a statue's maker), and its own filters next to the result. Funko keeps its raw-SQL list.
import type { Prisma } from '../generated/prisma/client.ts';
import { containsText } from './likePatterns.ts';
import { toOrderDirection, type SortDirection } from './pagination.ts';
import type { Section } from './sections.ts';

const WORD_SEPARATOR = /\s+/;

const ID_ORDER = { id: 'asc' } as const;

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
