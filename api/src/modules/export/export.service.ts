import { env } from '../../config/env.ts';
import { readSizeAsJpeg } from '../../lib/imageStorage.ts';
import { getAllImages } from '../images/images.service.ts';
import type { ImageListEntry } from '../images/images.type.ts';
import {
  BOOKS_SECTION,
  FUNKO_SECTION,
  LEGO_SECTION,
  GAMES_SECTION,
  MEDIA_SECTION,
  SECTION_ENTRY_PLURALS,
  SECTION_NAMES,
  SECTIONS,
  STATUES_SECTION,
  type Section,
} from '../../lib/sections.ts';
import { exportRepository, type ExportEntryImageRow, type ExportEntryItemRow } from './export.repository.ts';
import {
  entryColumns,
  ITEMS_CSV_COLUMNS,
  listColumns,
  toCsv,
  toEntryTree,
  toImagesCsv,
  toListCsv,
} from './export.formats.ts';
import {
  buildLookups,
  collectItemLines,
  collectRowLines,
  collectScopedLines,
  FILE_PREFIX,
  groupBy,
  loadSection,
  toEntriesScope,
  toListRows,
  type ListRow,
  type Lookups,
} from './export.lines.ts';
import type {
  EntriesExportResponse,
  EntryExportLine,
  ExportBooksSection,
  ExportEntriesQuery,
  ExportFunkoSection,
  ExportGamesSection,
  ExportLegoSection,
  ExportListKind,
  ExportListQuery,
  ExportMediaSection,
  ExportResponse,
  ExportStatuesSection,
  ImageExport,
  ImagesExportResponse,
  ListExportResponse,
} from './export.schema.ts';
import { toImagesSpreadsheet, toListSpreadsheet, toSpreadsheet, type SheetImage } from './export.spreadsheet.ts';

const WITH_ENTRIES_SUFFIX = '-with-entries';
const IMAGES_FILE_BASE = 'my-collection-hub-images';

export type ExportFile<Content> = { fileName: string; content: Content };

export async function getExport(): Promise<ExportResponse> {
  const tagIdsByItem = groupBy(await exportRepository.itemTags(), (itemTag) => itemTag.itemId);
  const [funko, statues, media, games, books, lego] = await Promise.all([
    loadFunkoSection(tagIdsByItem),
    loadStatuesSection(tagIdsByItem),
    loadMediaSection(tagIdsByItem),
    loadGamesSection(tagIdsByItem),
    loadBooksSection(tagIdsByItem),
    loadLegoSection(tagIdsByItem),
  ]);

  return { exportedAt: new Date().toISOString(), funko, statues, media, games, books, lego };
}

type ItemTagsByItem = Map<number, { itemId: number; tagId: number }[]>;

// A section's items, with their tags and ISO dates.
function toExportItems(items: ExportEntryItemRow[], tagIdsByItem: ItemTagsByItem) {
  return items.map((item) => ({
    ...item,
    tagIds: (tagIdsByItem.get(item.id) ?? []).map((itemTag) => itemTag.tagId),
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  }));
}

// Each entry's images, as the backup lists them under the entry.
function groupExportImages(images: ExportEntryImageRow[]) {
  const imagesByEntry = groupBy(images, (image) => image.entryId);

  return (entryId: number) =>
    (imagesByEntry.get(entryId) ?? []).map(({ id, fileKey, position }) => ({ id, fileKey, position }));
}

// The Funko section's block of the full backup.
async function loadFunkoSection(tagIdsByItem: ItemTagsByItem): Promise<ExportFunkoSection> {
  const [categories, series, funkos, images, collections, tags, items] = await Promise.all([
    exportRepository.categories(FUNKO_SECTION),
    exportRepository.series(FUNKO_SECTION),
    exportRepository.funkos(),
    exportRepository.images(FUNKO_SECTION),
    exportRepository.collections(FUNKO_SECTION),
    exportRepository.tags(FUNKO_SECTION),
    exportRepository.items(FUNKO_SECTION),
  ]);
  const imagesOf = groupExportImages(images);

  return {
    categories,
    series,
    funkos: funkos.map((funko) => ({
      ...funko,
      images: imagesOf(funko.id),
      createdAt: funko.createdAt.toISOString(),
      updatedAt: funko.updatedAt.toISOString(),
    })),
    collections,
    tags,
    items: toExportItems(items, tagIdsByItem),
  };
}

// The Statues section's block of the full backup.
async function loadStatuesSection(tagIdsByItem: ItemTagsByItem): Promise<ExportStatuesSection> {
  const [categories, makers, scales, statues, images, collections, tags, items] = await Promise.all([
    exportRepository.categories(STATUES_SECTION),
    exportRepository.makers(STATUES_SECTION),
    exportRepository.scales(STATUES_SECTION),
    exportRepository.statues(),
    exportRepository.images(STATUES_SECTION),
    exportRepository.collections(STATUES_SECTION),
    exportRepository.tags(STATUES_SECTION),
    exportRepository.items(STATUES_SECTION),
  ]);
  const imagesOf = groupExportImages(images);

  return {
    categories,
    makers,
    scales,
    statues: statues.map((statue) => ({
      ...statue,
      images: imagesOf(statue.id),
      createdAt: statue.createdAt.toISOString(),
      updatedAt: statue.updatedAt.toISOString(),
    })),
    collections,
    tags,
    items: toExportItems(items, tagIdsByItem),
  };
}

// The Books section's block of the full backup.
async function loadBooksSection(tagIdsByItem: ItemTagsByItem): Promise<ExportBooksSection> {
  const [categories, authors, series, books, images, collections, tags, items] = await Promise.all([
    exportRepository.categories(BOOKS_SECTION),
    exportRepository.authors(BOOKS_SECTION),
    exportRepository.series(BOOKS_SECTION),
    exportRepository.books(),
    exportRepository.images(BOOKS_SECTION),
    exportRepository.collections(BOOKS_SECTION),
    exportRepository.tags(BOOKS_SECTION),
    exportRepository.items(BOOKS_SECTION),
  ]);
  const imagesOf = groupExportImages(images);

  return {
    categories,
    authors,
    series,
    books: books.map((book) => ({
      ...book,
      images: imagesOf(book.id),
      createdAt: book.createdAt.toISOString(),
      updatedAt: book.updatedAt.toISOString(),
    })),
    collections,
    tags,
    items: toExportItems(items, tagIdsByItem),
  };
}

// The Media section's block of the full backup.
async function loadMediaSection(tagIdsByItem: ItemTagsByItem): Promise<ExportMediaSection> {
  const [categories, titles, images, collections, tags, items] = await Promise.all([
    exportRepository.categories(MEDIA_SECTION),
    exportRepository.mediaTitles(),
    exportRepository.images(MEDIA_SECTION),
    exportRepository.collections(MEDIA_SECTION),
    exportRepository.tags(MEDIA_SECTION),
    exportRepository.items(MEDIA_SECTION),
  ]);
  const imagesOf = groupExportImages(images);

  return {
    categories,
    titles: titles.map((title) => ({
      ...title,
      images: imagesOf(title.id),
      createdAt: title.createdAt.toISOString(),
      updatedAt: title.updatedAt.toISOString(),
    })),
    collections,
    tags,
    items: toExportItems(items, tagIdsByItem),
  };
}

// The Games section's block of the full backup.
async function loadGamesSection(tagIdsByItem: ItemTagsByItem): Promise<ExportGamesSection> {
  const [categories, platforms, games, images, collections, tags, items] = await Promise.all([
    exportRepository.categories(GAMES_SECTION),
    exportRepository.platforms(GAMES_SECTION),
    exportRepository.games(),
    exportRepository.images(GAMES_SECTION),
    exportRepository.collections(GAMES_SECTION),
    exportRepository.tags(GAMES_SECTION),
    exportRepository.items(GAMES_SECTION),
  ]);
  const imagesOf = groupExportImages(images);

  return {
    categories,
    platforms,
    games: games.map((game) => ({
      ...game,
      images: imagesOf(game.id),
      createdAt: game.createdAt.toISOString(),
      updatedAt: game.updatedAt.toISOString(),
    })),
    collections,
    tags,
    items: toExportItems(items, tagIdsByItem),
  };
}

// The Lego section's block of the full backup.
async function loadLegoSection(tagIdsByItem: ItemTagsByItem): Promise<ExportLegoSection> {
  const [categories, sets, images, collections, tags, items] = await Promise.all([
    exportRepository.categories(LEGO_SECTION),
    exportRepository.legoSets(),
    exportRepository.images(LEGO_SECTION),
    exportRepository.collections(LEGO_SECTION),
    exportRepository.tags(LEGO_SECTION),
    exportRepository.items(LEGO_SECTION),
  ]);
  const imagesOf = groupExportImages(images);

  return {
    categories,
    sets: sets.map((legoSet) => ({
      ...legoSet,
      images: imagesOf(legoSet.id),
      createdAt: legoSet.createdAt.toISOString(),
      updatedAt: legoSet.updatedAt.toISOString(),
    })),
    collections,
    tags,
    items: toExportItems(items, tagIdsByItem),
  };
}

// One line per item of every section, readable in any spreadsheet: which section, the shared columns and every
// section's own (empty where they do not apply).
export async function getItemsCsv(): Promise<string> {
  const sectionData = await Promise.all(SECTIONS.map(loadSection));
  const lines = sectionData.flatMap((data) => collectItemLines(data, buildLookups(data)));

  return toCsv(lines, ITEMS_CSV_COLUMNS);
}

// --- One section's entries, or those of one category, series, maker... collection or tag, or one entry -----------

async function getScopedLines({ section, ...filters }: ExportEntriesQuery) {
  const data = await loadSection(section);
  const lookups = buildLookups(data);
  const scope = toEntriesScope(filters, data, lookups);

  return { scope, lines: collectScopedLines(scope, data, lookups), lookups };
}

// One entry's images for the spreadsheet, main first, at the 480 px size (sharp enough at the size shown, and it
// keeps the file small). A file missing on disk is left out.
async function loadSheetImages(entryId: number, lookups: Lookups): Promise<SheetImage[]> {
  const images = lookups.imagesByEntry.get(entryId) ?? [];
  const jpegs = await Promise.all(images.map((image) => readSizeAsJpeg(entryId, image.fileKey, 'small')));

  return jpegs.filter((jpeg) => jpeg !== undefined);
}

export async function getEntriesCsv(query: ExportEntriesQuery): Promise<ExportFile<string>> {
  const { scope, lines } = await getScopedLines(query);

  return { fileName: `${scope.fileBase}.csv`, content: toCsv(lines, entryColumns(query.section)) };
}

// A single entry's spreadsheet also carries its images, on a sheet of their own; a bigger scope only links them.
export async function getEntriesSpreadsheet(query: ExportEntriesQuery): Promise<ExportFile<Buffer>> {
  const { scope, lines, lookups } = await getScopedLines(query);
  const sheetImages = query.entryId === undefined ? [] : await loadSheetImages(query.entryId, lookups);
  const content = await toSpreadsheet({
    sheetName: SECTION_ENTRY_PLURALS[query.section],
    columns: entryColumns(query.section),
    lines,
    sheetImages,
  });

  return { fileName: `${scope.fileBase}.xlsx`, content };
}

export async function getEntriesJson(query: ExportEntriesQuery): Promise<ExportFile<EntriesExportResponse>> {
  const { scope, lines } = await getScopedLines(query);
  const content = {
    exportedAt: new Date().toISOString(),
    section: query.section,
    scope: scope.label,
    entries: toEntryTree(lines),
  };

  return { fileName: `${scope.fileBase}.json`, content };
}

// --- Whole lists: every category, series, maker... collection or tag of a section, with or without their entries -

function listFileBase(kind: ExportListKind, section: Section, includeEntries: boolean): string {
  const sectionSlug = SECTION_NAMES[section].toLowerCase();

  return `${FILE_PREFIX}-${sectionSlug}-${kind}${includeEntries ? WITH_ENTRIES_SUFFIX : ''}`;
}

async function getListData(kind: ExportListKind, section: Section) {
  const data = await loadSection(section);
  const lookups = buildLookups(data);
  const rows = toListRows(kind, data);
  const linesOf = (row: ListRow) => collectRowLines(kind, row, data, lookups);

  return { rows, linesOf };
}

// Every line of every row, each once: an item carrying two tags would otherwise show up under both.
function uniqueLines(lineGroups: EntryExportLine[][]): EntryExportLine[] {
  const seen = new Set<EntryExportLine['itemId'] | string>();

  return lineGroups.flat().filter((line) => {
    const key = line.itemId ?? `entry-${line.entry.id}`;
    const isNew = !seen.has(key);

    seen.add(key);

    return isNew;
  });
}

// CSV holds one table: the list itself, or (with entries) the entries of every row, each line once.
export async function getListCsv(
  kind: ExportListKind,
  { section, includeEntries }: ExportListQuery,
): Promise<ExportFile<string>> {
  const { rows, linesOf } = await getListData(kind, section);
  const content = includeEntries
    ? toCsv(uniqueLines(rows.map(linesOf)), entryColumns(section))
    : toListCsv(listColumns(kind, section), rows);

  return { fileName: `${listFileBase(kind, section, includeEntries)}.csv`, content };
}

// A spreadsheet: the list as a table or, with entries, one sheet where each row folds open onto its entries (an
// item with two tags sits under both).
export async function getListSpreadsheet(
  kind: ExportListKind,
  { section, includeEntries }: ExportListQuery,
): Promise<ExportFile<Buffer>> {
  const { rows, linesOf } = await getListData(kind, section);
  const groups = includeEntries ? rows.map((row) => ({ row, lines: linesOf(row) })) : [];
  const entries = includeEntries ? { columns: entryColumns(section), groups } : null;
  const content = await toListSpreadsheet({ kind, section, listColumns: listColumns(kind, section), rows, entries });

  return { fileName: `${listFileBase(kind, section, includeEntries)}.xlsx`, content };
}

// JSON nests: each row carries its own entries (an item with two tags appears under both).
export async function getListJson(
  kind: ExportListKind,
  { section, includeEntries }: ExportListQuery,
): Promise<ExportFile<ListExportResponse>> {
  const { rows, linesOf } = await getListData(kind, section);
  const content = {
    exportedAt: new Date().toISOString(),
    section,
    kind,
    includesEntries: includeEntries,
    rows: rows.map((row) => {
      const fields = { ...row.summary, id: row.id, name: row.name };

      return includeEntries ? { ...fields, entries: toEntryTree(linesOf(row)) } : fields;
    }),
  };

  return { fileName: `${listFileBase(kind, section, includeEntries)}.json`, content };
}

// --- Every stored image: what it is and links to it, never the files themselves -------------------------------------

function absoluteUrl(url: string | null): string | null {
  return url === null ? null : new URL(url, env.APP_ORIGIN).toString();
}

function toImageExport(image: ImageListEntry): ImageExport {
  return {
    entryId: image.entry?.id ?? null,
    entrySection: image.entry?.section ?? null,
    entryName: image.entry?.name ?? null,
    entryCode: image.entry?.code ?? null,
    fileName: image.fileName,
    isMain: image.isMain,
    width: image.width,
    height: image.height,
    sizeBytes: image.sizeBytes,
    uploadedAt: image.createdAt,
    url: absoluteUrl(image.url),
    mediumUrl: absoluteUrl(image.mediumUrl),
    smallUrl: absoluteUrl(image.smallUrl),
  };
}

async function getImageExports(): Promise<ImageExport[]> {
  const entries = await getAllImages();

  return entries.map(toImageExport);
}

export async function getImagesCsv(): Promise<ExportFile<string>> {
  return { fileName: `${IMAGES_FILE_BASE}.csv`, content: toImagesCsv(await getImageExports()) };
}

export async function getImagesSpreadsheet(): Promise<ExportFile<Buffer>> {
  return { fileName: `${IMAGES_FILE_BASE}.xlsx`, content: await toImagesSpreadsheet(await getImageExports()) };
}

export async function getImagesJson(): Promise<ExportFile<ImagesExportResponse>> {
  const content = { exportedAt: new Date().toISOString(), images: await getImageExports() };

  return { fileName: `${IMAGES_FILE_BASE}.json`, content };
}
