// The rules of the API's GET /export/entries.{csv,json,xlsx} over the mock store: every section's entries with
// their own columns, which entries one filter keeps, the file name, and the lines every format is built from.
import { ExportScopeUtil, SectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import type { MockItemRow, MockNamedRow } from '@mocks/mockStore.type';
import { badRequest, notFound } from '@mocks/mockResponses';
import { readSection } from '@mocks/mockSections';
import { inSection } from '@mocks/mockStoreUtils';
import { SECTION_PARAM } from '@services/exportService/exportService';
import { SECTION_CATEGORY_NOUNS, SECTION_ENTRY_LABELS, SECTION_ENTRY_NOUNS, SECTION_LABELS } from '@utils/sectionUtils';

export const CSV_CONTENT_TYPE = 'text/csv; charset=utf-8';
export const CSV_LINE_BREAK = '\r\n';
export const XLSX_CONTENT_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const TAG_SEPARATOR = '; ';
export const CENTS_PER_UNIT = 100;
const PRICE_DECIMALS = 2;
export const FILE_PREFIX = 'my-collection-hub';
const NON_FILE_NAME_CHARACTERS = /[^a-z0-9]+/g;
const EDGE_DASHES = /^-+|-+$/g;
const NEEDS_QUOTING = /[",\r\n]/;

export type Cell = string | number | boolean | null;

// The filters that select a managed value (a series, a maker...).
type ManagedScope =
  | typeof ExportScopeUtil.SERIES
  | typeof ExportScopeUtil.MAKER
  | typeof ExportScopeUtil.SCALE
  | typeof ExportScopeUtil.PLATFORM
  | typeof ExportScopeUtil.AUTHOR;

// The managed values an entry points at, by the filter that selects them.
type EntryListIds = Partial<Record<ManagedScope, number | null>>;

// Any section's entry as the export reads it: its shared columns, the ids it points at, and its own fields.
export type MockExportEntry = {
  id: number;
  section: SectionUtil;
  name: string;
  categoryId: number | null;
  listIds: EntryListIds;
  details: Record<string, Cell>;
};

// A section's own field: its JSON key and its CSV header, in the API's order (export.sectionFields.ts).
type SectionField = { key: string; csvHeader: string };

const SECTION_FIELDS: Record<SectionUtil, SectionField[]> = {
  [SectionUtil.FUNKO]: [
    { key: 'number', csvHeader: 'number' },
    { key: 'series', csvHeader: 'series' },
    { key: 'type', csvHeader: 'type' },
    { key: 'isChase', csvHeader: 'is_chase' },
    { key: 'exclusive', csvHeader: 'exclusive' },
    { key: 'barcode', csvHeader: 'barcode' },
  ],
  [SectionUtil.STATUES]: [
    { key: 'maker', csvHeader: 'maker' },
    { key: 'scale', csvHeader: 'scale' },
  ],
  [SectionUtil.BOOKS]: [
    { key: 'author', csvHeader: 'author' },
    { key: 'series', csvHeader: 'series' },
    { key: 'volumeNumber', csvHeader: 'volume_number' },
    { key: 'isbn', csvHeader: 'isbn' },
    { key: 'format', csvHeader: 'format' },
  ],
  [SectionUtil.MEDIA]: [
    { key: 'type', csvHeader: 'type' },
    { key: 'format', csvHeader: 'format' },
    { key: 'year', csvHeader: 'year' },
  ],
  [SectionUtil.GAMES]: [
    { key: 'platform', csvHeader: 'platform' },
    { key: 'format', csvHeader: 'format' },
    { key: 'year', csvHeader: 'year' },
  ],
  [SectionUtil.LEGO]: [
    { key: 'setNumber', csvHeader: 'set_number' },
    { key: 'pieceCount', csvHeader: 'piece_count' },
    { key: 'year', csvHeader: 'year' },
  ],
};

const LEADING_HEADERS = ['collection', 'entry_id', 'name', 'category'];
const TRAILING_HEADERS = [
  'quantity',
  'condition',
  'purchase_price',
  'purchase_currency',
  'purchased_at',
  'tags',
  'notes',
  'image_urls',
];

function nameOf(rows: MockNamedRow[], id: number | null | undefined): string | null {
  return rows.find((row) => row.id === id)?.name ?? null;
}

// Every section's entries, each in the shape above.
const ENTRY_READERS: Record<SectionUtil, () => MockExportEntry[]> = {
  [SectionUtil.FUNKO]: () =>
    mockStore.funkos.map((funko) => ({
      id: funko.id,
      section: SectionUtil.FUNKO,
      name: funko.name,
      categoryId: funko.categoryId,
      listIds: { [ExportScopeUtil.SERIES]: funko.seriesId },
      details: {
        number: funko.number,
        series: nameOf(mockStore.series, funko.seriesId),
        type: funko.type,
        isChase: funko.isChase,
        exclusive: funko.exclusive,
        barcode: funko.barcode,
      },
    })),
  [SectionUtil.STATUES]: () =>
    mockStore.statues.map((statue) => ({
      id: statue.id,
      section: SectionUtil.STATUES,
      name: statue.name,
      categoryId: statue.categoryId,
      listIds: { [ExportScopeUtil.MAKER]: statue.makerId, [ExportScopeUtil.SCALE]: statue.scaleId },
      details: { maker: nameOf(mockStore.makers, statue.makerId), scale: nameOf(mockStore.scales, statue.scaleId) },
    })),
  [SectionUtil.BOOKS]: () =>
    mockStore.books.map((book) => ({
      id: book.id,
      section: SectionUtil.BOOKS,
      name: book.name,
      categoryId: book.categoryId,
      listIds: { [ExportScopeUtil.AUTHOR]: book.authorId, [ExportScopeUtil.SERIES]: book.seriesId },
      details: {
        author: nameOf(mockStore.authors, book.authorId),
        series: nameOf(mockStore.series, book.seriesId),
        volumeNumber: book.volumeNumber,
        isbn: book.isbn,
        format: book.format,
      },
    })),
  [SectionUtil.MEDIA]: () =>
    mockStore.mediaTitles.map((title) => ({
      id: title.id,
      section: SectionUtil.MEDIA,
      name: title.name,
      categoryId: title.categoryId,
      listIds: {},
      details: { type: title.type, format: title.format, year: title.year },
    })),
  [SectionUtil.GAMES]: () =>
    mockStore.games.map((game) => ({
      id: game.id,
      section: SectionUtil.GAMES,
      name: game.name,
      categoryId: game.categoryId,
      listIds: { [ExportScopeUtil.PLATFORM]: game.platformId },
      details: {
        platform: nameOf(mockStore.platforms, game.platformId),
        format: game.format,
        year: game.year,
      },
    })),
  [SectionUtil.LEGO]: () =>
    mockStore.legoSets.map((legoSet) => ({
      id: legoSet.id,
      section: SectionUtil.LEGO,
      name: legoSet.name,
      categoryId: legoSet.categoryId,
      listIds: {},
      details: { setNumber: legoSet.setNumber, pieceCount: legoSet.pieceCount, year: legoSet.year },
    })),
};

export function entriesOf(section: SectionUtil): MockExportEntry[] {
  return ENTRY_READERS[section]();
}

// The CSV header of one section's entries: the shared columns with the section's own between them.
export function entryCsvHeader(section: SectionUtil): string[] {
  return [...LEADING_HEADERS, ...SECTION_FIELDS[section].map((field) => field.csvHeader), ...TRAILING_HEADERS];
}

// Every section's fields, each key once, in section order: the items CSV's own columns.
function fieldsOfEverySection(): SectionField[] {
  const seen = new Set<string>();

  return Object.values(SectionUtil)
    .flatMap((section) => SECTION_FIELDS[section])
    .filter((field) => {
      const isNew = !seen.has(field.key);

      seen.add(field.key);

      return isNew;
    });
}

export const ITEMS_CSV_HEADER = [
  'section',
  ...LEADING_HEADERS,
  ...fieldsOfEverySection().map((field) => field.csvHeader),
  ...TRAILING_HEADERS,
];

function toCell(value: Cell): string {
  if (value === null) return '';

  const text = String(value);

  return NEEDS_QUOTING.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

// An entry in readable form (names, not ids), its own fields beside the shared ones, as the API's JSON shows it.
export function toEntryFields(entry: MockExportEntry) {
  return {
    id: entry.id,
    section: entry.section,
    name: entry.name,
    category: nameOf(mockStore.categories, entry.categoryId),
    ...entry.details,
    imageUrls: mockStore.images.filter((image) => image.entryId === entry.id).map((image) => image.url),
  };
}

// One of its items in readable form; the price in units (14.99), not cents.
export function toItemFields(item: MockItemRow) {
  return {
    collection: mockStore.collections.find((collection) => collection.id === item.collectionId)?.name ?? '',
    quantity: item.quantity,
    condition: item.condition,
    purchasePrice: item.purchasePriceCents === null ? null : item.purchasePriceCents / CENTS_PER_UNIT,
    purchaseCurrency: item.purchaseCurrency,
    purchasedAt: item.purchasedAt,
    tags: item.tagIds.map((tagId) => mockStore.tags.find((tag) => tag.id === tagId)?.name ?? ''),
    notes: item.notes,
  };
}

export type ExportLine = { entry: MockExportEntry; item: MockItemRow | null };

// The cells of one line, under these headers: the shared ones, then the entry's own fields by header.
export function toCells({ entry, item }: ExportLine, header: string[]): Cell[] {
  const fields = toEntryFields(entry);
  const itemFields = item ? toItemFields(item) : null;
  const ownFields = new Map(SECTION_FIELDS[entry.section].map((field) => [field.csvHeader, entry.details[field.key]]));
  const sharedCells: Record<string, Cell> = {
    section: SECTION_LABELS[entry.section],
    collection: itemFields?.collection ?? null,
    entry_id: fields.id,
    name: fields.name,
    category: fields.category,
    quantity: itemFields?.quantity ?? null,
    condition: itemFields?.condition ?? null,
    purchase_price: itemFields?.purchasePrice?.toFixed(PRICE_DECIMALS) ?? null,
    purchase_currency: itemFields?.purchaseCurrency ?? null,
    purchased_at: itemFields?.purchasedAt ?? null,
    tags: itemFields?.tags.join(TAG_SEPARATOR) ?? '',
    notes: itemFields?.notes ?? null,
    image_urls: fields.imageUrls.join(' '),
  };

  return header.map((column) => sharedCells[column] ?? ownFields.get(column) ?? null);
}

export function toCsvLine(cells: Cell[]): string {
  return cells.map(toCell).join(',');
}

export function toCsv(header: string[], rows: Cell[][]): string {
  return [header.join(','), ...rows.map(toCsvLine)].join(CSV_LINE_BREAK) + CSV_LINE_BREAK;
}

function toFileBase(kind: string, name: string): string {
  return `${kind}-${name.toLowerCase().replace(NON_FILE_NAME_CHARACTERS, '-').replace(EDGE_DASHES, '')}`;
}

// How each filter narrows a section, and what the file is called: the same rules as the API's.
type ScopeReader = {
  kind: string;
  // What a missing id names in the 404 ("Maker 9 not found").
  entity: (section: SectionUtil) => string;
  fileKind: (section: SectionUtil) => string;
  nameOf: (id: number, section: SectionUtil) => string | undefined;
  isEntryIncluded?: (entry: MockExportEntry, id: number) => boolean;
  isItemIncluded?: (item: MockItemRow, id: number) => boolean;
};

export type MockSectionNamedRow = MockNamedRow & { section: SectionUtil };

// The name of a row with that id in that section; undefined for another section's row.
function sectionRowName(rows: MockSectionNamedRow[], id: number, section: SectionUtil): string | undefined {
  return inSection(rows, section).find((row) => row.id === id)?.name;
}

function managedScope(
  entity: string,
  kind: string,
  scope: ManagedScope,
  rows: () => MockSectionNamedRow[],
): ScopeReader {
  return {
    kind,
    entity: () => entity,
    fileKind: () => kind,
    nameOf: (id, section) => sectionRowName(rows(), id, section),
    isEntryIncluded: (entry, id) => entry.listIds[scope] === id,
  };
}

const SCOPE_READERS: Record<ExportScopeUtil, ScopeReader> = {
  [ExportScopeUtil.CATEGORY]: {
    kind: 'category',
    entity: () => 'Category',
    fileKind: (section) => SECTION_CATEGORY_NOUNS[section],
    nameOf: (id, section) => sectionRowName(mockStore.categories, id, section),
    isEntryIncluded: (entry, id) => entry.categoryId === id,
  },
  [ExportScopeUtil.SERIES]: managedScope('Series', 'series', ExportScopeUtil.SERIES, () => mockStore.series),
  [ExportScopeUtil.MAKER]: managedScope('Maker', 'maker', ExportScopeUtil.MAKER, () => mockStore.makers),
  [ExportScopeUtil.SCALE]: managedScope('Scale', 'scale', ExportScopeUtil.SCALE, () => mockStore.scales),
  [ExportScopeUtil.PLATFORM]: managedScope('Platform', 'platform', ExportScopeUtil.PLATFORM, () => mockStore.platforms),
  [ExportScopeUtil.AUTHOR]: managedScope('Author', 'author', ExportScopeUtil.AUTHOR, () => mockStore.authors),
  [ExportScopeUtil.COLLECTION]: {
    kind: 'collection',
    entity: () => 'Collection',
    fileKind: () => 'collection',
    nameOf: (id, section) => sectionRowName(mockStore.collections, id, section),
    isItemIncluded: (item, id) => item.collectionId === id,
  },
  [ExportScopeUtil.TAG]: {
    kind: 'tag',
    entity: () => 'Tag',
    fileKind: () => 'tag',
    nameOf: (id, section) => sectionRowName(mockStore.tags, id, section),
    isItemIncluded: (item, id) => item.tagIds.includes(id),
  },
  [ExportScopeUtil.ENTRY]: {
    kind: 'entry',
    entity: (section) => SECTION_ENTRY_NOUNS[section].replace(/^./, (letter) => letter.toUpperCase()),
    fileKind: (section) => SECTION_ENTRY_NOUNS[section],
    nameOf: (id, section) => entriesOf(section).find((entry) => entry.id === id)?.name,
    isEntryIncluded: (entry, id) => entry.id === id,
  },
};

// One line per entry and item; with an entry filter (or none), an entry in no collection gets one line.
function linesFor(section: SectionUtil, reader: ScopeReader | undefined, id: number): ExportLine[] {
  return entriesOf(section).flatMap((entry): ExportLine[] => {
    const items = mockStore.items.filter((item) => item.entryId === entry.id);

    if (reader?.isItemIncluded) {
      return items.filter((item) => reader.isItemIncluded?.(item, id)).map((item) => ({ entry, item }));
    }

    const isIncluded = reader?.isEntryIncluded?.(entry, id) ?? true;

    if (!isIncluded) return [];

    return items.length === 0 ? [{ entry, item: null }] : items.map((item) => ({ entry, item }));
  });
}

// What a file was narrowed to: the filter's kind and the name of its value.
type ScopeLabel = { kind: string; name: string };

type ScopedExport = {
  section: SectionUtil;
  fileBase: string;
  scope: ScopeLabel | null;
  lines: ExportLine[];
};

// The section and the filter in a request's query, resolved; or the API's refusal: a 400 for no section or two
// filters at once, a 404 for an id the section does not have.
export function readScopedExport(requestUrl: string): ScopedExport | Response {
  const params = new URL(requestUrl).searchParams;
  const section = readSection(params.get(SECTION_PARAM));
  const scopes = Object.values(ExportScopeUtil).filter((param) => params.has(param));
  const hasSeveralFilters = scopes.length > 1;

  if (section instanceof Response) return section;
  if (hasSeveralFilters) return badRequest(`Pick one of ${Object.values(ExportScopeUtil).join(', ')}`);

  const [scope] = scopes;

  if (!scope) {
    const fileBase = `${FILE_PREFIX}-${SECTION_ENTRY_LABELS[section].toLowerCase()}`;

    return { section, fileBase, scope: null, lines: linesFor(section, undefined, 0) };
  }

  const id = Number(params.get(scope));
  const reader = SCOPE_READERS[scope];
  const name = reader.nameOf(id, section);

  if (name === undefined) return notFound(reader.entity(section), id);

  return {
    section,
    fileBase: toFileBase(reader.fileKind(section), name),
    scope: { kind: reader.kind, name },
    lines: linesFor(section, reader, id),
  };
}

export function attachment(fileName: string): string {
  return `attachment; filename="${fileName}"`;
}

// The lines of one row of a whole-list export (its entries and their items there).
export function linesOfRow(section: SectionUtil, scope: ExportScopeUtil, id: number): ExportLine[] {
  return linesFor(section, SCOPE_READERS[scope], id);
}

type EntryWithItems = ReturnType<typeof toEntryFields> & { items: ReturnType<typeof toItemFields>[] };

// JSON keeps one object per entry with its items inside, like the API.
export function toEntryTree(lines: ExportLine[]): EntryWithItems[] {
  const byEntry = new Map<number, EntryWithItems>();

  for (const { entry, item } of lines) {
    const tree = byEntry.get(entry.id) ?? { ...toEntryFields(entry), items: [] };

    if (item) tree.items.push(toItemFields(item));
    byEntry.set(entry.id, tree);
  }

  return [...byEntry.values()];
}
