// The data side of every readable export: loads one section's tables once, resolves ids to names, and builds export
// lines (an entry and one of its items) for a scope (one category, series, maker, collection, tag... or everything).
import { env } from '../../config/env.ts';
import { NotFoundError } from '../../lib/httpErrors.ts';
import { sizeUrl } from '../../lib/imageStorage.ts';
import {
  SECTION_CATEGORY_NOUNS,
  SECTION_ENTRY_NOUNS,
  SECTION_ENTRY_PLURALS,
  type Section,
} from '../../lib/sections.ts';
import { exportRepository, type ExportEntryItemRow, type ExportEntryRow } from './export.repository.ts';
import type {
  EntryExportLine,
  ExportEntriesQuery,
  ExportListKind,
  ExportScopeFilter,
  ExportScopeKind,
} from './export.schema.ts';
import { EXPORT_SCOPE_FILTERS } from './export.schema.ts';
import { ENTRY_LIST_IDS, sectionDetailsOf, type CellValue } from './export.sectionFields.ts';

const CENTS_PER_UNIT = 100;
// Every download's name starts with the app's.
export const FILE_PREFIX = 'my-collection-hub';
const FALLBACK_FILE_NAME_SLUG = 'export';
const NON_FILE_NAME_CHARACTERS = /[^a-z0-9]+/g;
const EDGE_DASHES = /^-+|-+$/g;

type EntryRow = ExportEntryRow;
type ItemRow = ExportEntryItemRow;

type ScopeReader = {
  // The thing a missing id names in the 404 ("Category 9 not found"), and the label's kind.
  entity: (section: Section) => string;
  kind: ExportScopeKind;
  // The first word of the file name ("theme-star-wars.csv", "statue-groot.json").
  fileKind: (section: Section) => string;
  names: (lookups: Lookups) => Map<number, string>;
  // Category, series, maker... and the entry itself narrow the entries; collection and tag narrow their items.
  isEntryIncluded?: (entry: EntryRow, id: number) => boolean;
  isItemIncluded?: (item: ItemRow, id: number, lookups: Lookups) => boolean;
};

// A managed list's filter: the entries that point at the value.
function managedScope(
  entity: string,
  kind: ExportScopeKind,
  names: (lookups: Lookups) => Map<number, string>,
  idOf: (entry: EntryRow) => number | null,
): ScopeReader {
  return {
    entity: () => entity,
    kind,
    fileKind: () => kind,
    names,
    isEntryIncluded: (entry, id) => idOf(entry) === id,
  };
}

const SCOPE_READERS: Record<ExportScopeFilter, ScopeReader> = {
  categoryId: {
    entity: () => 'Category',
    kind: 'category',
    fileKind: (section) => SECTION_CATEGORY_NOUNS[section],
    names: (lookups) => lookups.categoryNames,
    isEntryIncluded: (entry, id) => entry.categoryId === id,
  },
  seriesId: managedScope('Series', 'series', (lookups) => lookups.listNames.series, ENTRY_LIST_IDS.seriesId),
  makerId: managedScope('Maker', 'maker', (lookups) => lookups.listNames.makers, ENTRY_LIST_IDS.makerId),
  scaleId: managedScope('Scale', 'scale', (lookups) => lookups.listNames.scales, ENTRY_LIST_IDS.scaleId),
  platformId: managedScope('Platform', 'platform', (lookups) => lookups.listNames.platforms, ENTRY_LIST_IDS.platformId),
  authorId: managedScope('Author', 'author', (lookups) => lookups.listNames.authors, ENTRY_LIST_IDS.authorId),
  collectionId: {
    entity: () => 'Collection',
    kind: 'collection',
    fileKind: () => 'collection',
    names: (lookups) => lookups.collectionNames,
    isItemIncluded: (item, id) => item.collectionId === id,
  },
  tagId: {
    entity: () => 'Tag',
    kind: 'tag',
    fileKind: () => 'tag',
    names: (lookups) => lookups.tagNames,
    isItemIncluded: (item, id, lookups) => itemTagIds(item, lookups).includes(id),
  },
  entryId: {
    entity: (section) => SECTION_ENTRY_NOUNS[section],
    kind: 'entry',
    fileKind: (section) => SECTION_ENTRY_NOUNS[section].toLowerCase(),
    names: (lookups) => lookups.entryNames,
    isEntryIncluded: (entry, id) => entry.id === id,
  },
};

// A list row's managed values: each with the number of the section's entries that point at it.
function managedRows(values: NamedRow[], data: SectionData, idOf: (entry: EntryRow) => number | null): ListRow[] {
  const entryCounts = countBy(data.entries, idOf);

  return values.map(({ id, name }) => ({ id, name, summary: { id, name, entryCount: entryCounts.get(id) ?? 0 } }));
}

const LIST_READERS: Record<ExportListKind, ListReader> = {
  categories: {
    scopeFilter: 'categoryId',
    rows: (data) => managedRows(data.categories, data, (entry) => entry.categoryId),
  },
  series: { scopeFilter: 'seriesId', rows: (data) => managedRows(data.series, data, ENTRY_LIST_IDS.seriesId) },
  makers: { scopeFilter: 'makerId', rows: (data) => managedRows(data.makers, data, ENTRY_LIST_IDS.makerId) },
  scales: { scopeFilter: 'scaleId', rows: (data) => managedRows(data.scales, data, ENTRY_LIST_IDS.scaleId) },
  platforms: {
    scopeFilter: 'platformId',
    rows: (data) => managedRows(data.platforms, data, ENTRY_LIST_IDS.platformId),
  },
  authors: { scopeFilter: 'authorId', rows: (data) => managedRows(data.authors, data, ENTRY_LIST_IDS.authorId) },
  collections: {
    scopeFilter: 'collectionId',
    rows: (data) => {
      const itemsByCollection = groupBy(data.items, (item) => item.collectionId);

      return data.collections.map(({ id, name, notes, isDefault }) => ({
        id,
        name,
        summary: { id, name, notes, isDefault, ...collectionTotals(itemsByCollection.get(id) ?? []) },
      }));
    },
  },
  tags: {
    scopeFilter: 'tagId',
    rows: (data) => {
      const itemIds = new Set(data.items.map((item) => item.id));
      const sectionItemTags = data.itemTags.filter((itemTag) => itemIds.has(itemTag.itemId));
      const itemCounts = countBy(sectionItemTags, (itemTag) => itemTag.tagId);

      return data.tags.map(({ id, name, notes }) => ({
        id,
        name,
        summary: { id, name, notes, itemCount: itemCounts.get(id) ?? 0 },
      }));
    },
  },
};

export function groupBy<Row, Key>(rows: Row[], keyOf: (row: Row) => Key): Map<Key, Row[]> {
  const grouped = new Map<Key, Row[]>();

  for (const row of rows) {
    const key = keyOf(row);
    const bucket = grouped.get(key) ?? [];

    bucket.push(row);
    grouped.set(key, bucket);
  }

  return grouped;
}

// Everything one section's export needs: its entries and their images and items, and its lists. A list the section
// does not have comes back empty.
export async function loadSection(section: Section) {
  const [entries, images, items, itemTags, categories, series, makers, scales, platforms, authors, collections, tags] =
    await Promise.all([
      exportRepository.entries(section),
      exportRepository.images(section),
      exportRepository.items(section),
      exportRepository.itemTags(),
      exportRepository.categories(section),
      exportRepository.series(section),
      exportRepository.makers(section),
      exportRepository.scales(section),
      exportRepository.platforms(section),
      exportRepository.authors(section),
      exportRepository.collections(section),
      exportRepository.tags(section),
    ]);

  return {
    section,
    entries,
    images,
    items,
    itemTags,
    categories,
    series,
    makers,
    scales,
    platforms,
    authors,
    collections,
    tags,
  };
}

export type SectionData = Awaited<ReturnType<typeof loadSection>>;
type NamedRow = { id: number; name: string };

function namesById(rows: NamedRow[]): Map<number, string> {
  return new Map(rows.map((row) => [row.id, row.name]));
}

// Names by id, built once per export, for the readable columns.
export function buildLookups(data: SectionData) {
  return {
    categoryNames: namesById(data.categories),
    collectionNames: namesById(data.collections),
    tagNames: namesById(data.tags),
    entryNames: namesById(data.entries),
    listNames: {
      series: namesById(data.series),
      makers: namesById(data.makers),
      scales: namesById(data.scales),
      platforms: namesById(data.platforms),
      authors: namesById(data.authors),
    },
    tagIdsByItem: groupBy(data.itemTags, (itemTag) => itemTag.itemId),
    // Already ordered by position, so the main image comes first.
    imagesByEntry: groupBy(data.images, (image) => image.entryId),
  };
}

export type Lookups = ReturnType<typeof buildLookups>;

// Absolute links, so a link copied out of a spreadsheet still opens the image.
function imageUrlsOf(entryId: number, lookups: Lookups): string[] {
  const images = lookups.imagesByEntry.get(entryId) ?? [];

  return images.map((image) => new URL(sizeUrl(entryId, image.fileKey, 'large'), env.APP_ORIGIN).toString());
}

function itemTagIds(item: ItemRow, lookups: Lookups): number[] {
  return (lookups.tagIdsByItem.get(item.id) ?? []).map((itemTag) => itemTag.tagId);
}

function centsToUnits(cents: number | null): number | null {
  return cents === null ? null : cents / CENTS_PER_UNIT;
}

// An entry and one of its items in readable form (names, not ids): the unit every export format is built from.
export function toExportLine(entry: EntryRow, item: ItemRow | null, lookups: Lookups): EntryExportLine {
  const fields = {
    id: entry.id,
    section: entry.section,
    name: entry.name,
    category: entry.categoryId === null ? null : (lookups.categoryNames.get(entry.categoryId) ?? null),
    details: sectionDetailsOf(entry, lookups.listNames),
    imageUrls: imageUrlsOf(entry.id, lookups),
  };

  if (!item) return { entry: fields, item: null, itemId: null };

  return {
    entry: fields,
    itemId: item.id,
    item: {
      collection: lookups.collectionNames.get(item.collectionId) ?? '',
      quantity: item.quantity,
      condition: item.condition,
      purchasePrice: centsToUnits(item.purchasePriceCents),
      purchaseCurrency: item.purchaseCurrency,
      purchasedAt: item.purchasedAt,
      tags: itemTagIds(item, lookups).map((tagId) => lookups.tagNames.get(tagId) ?? ''),
      notes: item.notes,
    },
  };
}

// One line per item of the section, in item order: the items CSV.
export function collectItemLines(data: SectionData, lookups: Lookups): EntryExportLine[] {
  const entriesById = new Map(data.entries.map((entry) => [entry.id, entry]));

  return data.items.flatMap((item) => {
    const entry = entriesById.get(item.entryId);

    return entry ? [toExportLine(entry, item, lookups)] : [];
  });
}

function toFileBase(kind: string, name: string): string {
  const slug = name.toLowerCase().replace(NON_FILE_NAME_CHARACTERS, '-').replace(EDGE_DASHES, '');

  return `${kind}-${slug || FALLBACK_FILE_NAME_SLUG}`;
}

// The query's filters (its `section` is the data's).
type ScopeFilters = Partial<Pick<ExportEntriesQuery, ExportScopeFilter>>;

export type EntriesScope = {
  // The download's name without its extension, and what it was narrowed to (null: every entry of the section).
  fileBase: string;
  label: { kind: ExportScopeKind; name: string } | null;
  isEntryIncluded: (entry: EntryRow) => boolean;
  // Undefined: every item of an included entry, and one line for an entry in no collection.
  isItemIncluded?: (item: ItemRow) => boolean;
};

// The one filter the query sets, with its id; undefined when it sets none (the schema allows one at most).
function readScopeFilter(query: ScopeFilters): [ExportScopeFilter, number] | undefined {
  const filter = EXPORT_SCOPE_FILTERS.find((key) => query[key] !== undefined);
  const id = filter ? query[filter] : undefined;

  return filter && id !== undefined ? [filter, id] : undefined;
}

// Which entries (and which of their items) one filter keeps, and the file it downloads as. A filter id the section
// does not have is a 404, not an empty file.
export function toEntriesScope(query: ScopeFilters, data: SectionData, lookups: Lookups): EntriesScope {
  const scopeFilter = readScopeFilter(query);

  if (!scopeFilter) {
    const fileBase = `${FILE_PREFIX}-${SECTION_ENTRY_PLURALS[data.section].toLowerCase()}`;

    return { fileBase, label: null, isEntryIncluded: () => true };
  }

  const [filter, id] = scopeFilter;
  const reader = SCOPE_READERS[filter];
  const name = reader.names(lookups).get(id);

  if (name === undefined) throw new NotFoundError(reader.entity(data.section), id);

  const fileBase = toFileBase(reader.fileKind(data.section), name);
  const label = { kind: reader.kind, name };

  const { isEntryIncluded: isEntryInScope, isItemIncluded: isItemInScope } = reader;

  if (isEntryInScope) return { fileBase, label, isEntryIncluded: (entry) => isEntryInScope(entry, id) };

  const isItemIncluded = (item: ItemRow) => isItemInScope?.(item, id, lookups) ?? true;
  const entryIds = new Set(data.items.filter(isItemIncluded).map((item) => item.entryId));

  return { fileBase, label, isEntryIncluded: (entry) => entryIds.has(entry.id), isItemIncluded };
}

// The lines a scope keeps: one per entry and item it has there, or one with no item for an entry in no collection
// (every filter but collection and tag).
export function collectScopedLines(scope: EntriesScope, data: SectionData, lookups: Lookups): EntryExportLine[] {
  const itemsByEntry = groupBy(data.items, (item) => item.entryId);

  return data.entries.filter(scope.isEntryIncluded).flatMap((entry) => {
    const entryItems = itemsByEntry.get(entry.id) ?? [];

    if (scope.isItemIncluded) {
      return entryItems.filter(scope.isItemIncluded).map((item) => toExportLine(entry, item, lookups));
    }

    if (entryItems.length === 0) return [toExportLine(entry, null, lookups)];

    return entryItems.map((item) => toExportLine(entry, item, lookups));
  });
}

// --- Whole lists (every category, series, maker... collection or tag of a section) ------------------------------

// One row of a list export: its id and name, and its summary columns.
export type ListRow = { id: number; name: string; summary: Record<string, CellValue> };

type ListReader = {
  // The filter that selects a row's entries.
  scopeFilter: ExportScopeFilter;
  rows: (data: SectionData) => ListRow[];
};

function countBy<Row>(rows: Row[], keyOf: (row: Row) => number | null): Map<number | null, number> {
  const counts = new Map<number | null, number>();

  for (const row of rows) counts.set(keyOf(row), (counts.get(keyOf(row)) ?? 0) + 1);

  return counts;
}

function byName(first: ListRow, second: ListRow): number {
  return first.name.localeCompare(second.name);
}

function collectionTotals(items: ItemRow[]) {
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalSpentCents = items.reduce((sum, item) => sum + (item.purchasePriceCents ?? 0) * item.quantity, 0);

  return { itemCount: items.length, totalQuantity, totalSpent: totalSpentCents / CENTS_PER_UNIT };
}

// The list's rows, by name.
export function toListRows(kind: ExportListKind, data: SectionData): ListRow[] {
  return LIST_READERS[kind].rows(data).sort(byName);
}

// The lines one row of a list holds (its entries and their items there).
export function collectRowLines(
  kind: ExportListKind,
  row: ListRow,
  data: SectionData,
  lookups: Lookups,
): EntryExportLine[] {
  const scope = toEntriesScope({ [LIST_READERS[kind].scopeFilter]: row.id }, data, lookups);

  return collectScopedLines(scope, data, lookups);
}
