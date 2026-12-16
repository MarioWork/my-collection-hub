import { z } from 'zod';
import { IdParamSchema } from '../../lib/ids.ts';
import { BOOK_FORMATS } from '../books/books.type.ts';
import { ITEM_CONDITIONS } from '../collections/collections.type.ts';
import { FUNKO_TYPES } from '../funkos/funkos.type.ts';
import type { CellValue } from './export.sectionFields.ts';
import { MEDIA_FORMATS, MEDIA_TYPES } from '../media/media.type.ts';
import { GAME_FORMATS } from '../games/games.type.ts';
import { BooleanQuerySchema } from '../../lib/queryParams.ts';
import { SectionSchema, type Section } from '../../lib/sections.ts';

const ExportNamedSchema = z.object({ id: z.number().int(), name: z.string() });

const ExportImageSchema = z.object({ id: z.number().int(), fileKey: z.string(), position: z.number().int() });

const ExportFunkoSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  number: z.string(),
  type: z.enum(FUNKO_TYPES),
  categoryId: z.number().int(),
  seriesId: z.number().int(),
  isChase: z.boolean(),
  exclusive: z.string(),
  barcode: z.string().nullable(),
  images: z.array(ExportImageSchema),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

const ExportCollectionSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  notes: z.string().nullable(),
  isDefault: z.boolean(),
});

const ExportTagSchema = z.object({ id: z.number().int(), name: z.string(), notes: z.string().nullable() });

const ExportItemSchema = z.object({
  id: z.number().int(),
  collectionId: z.number().int(),
  entryId: z.number().int(),
  quantity: z.number().int(),
  condition: z.enum(ITEM_CONDITIONS).nullable(),
  purchasePriceCents: z.number().int().nullable(),
  purchaseCurrency: z.string(),
  purchasedAt: z.string().nullable(),
  notes: z.string().nullable(),
  tagIds: z.array(z.number().int()),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

const ExportStatueSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  categoryId: z.number().int().nullable(),
  makerId: z.number().int().nullable(),
  scaleId: z.number().int().nullable(),
  images: z.array(ExportImageSchema),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

// The Funko section, in the full backup: its own lists, funkos, collections, tags and items.
const ExportFunkoSectionSchema = z.object({
  categories: z.array(ExportNamedSchema),
  series: z.array(ExportNamedSchema),
  funkos: z.array(ExportFunkoSchema),
  collections: z.array(ExportCollectionSchema),
  tags: z.array(ExportTagSchema),
  items: z.array(ExportItemSchema),
});

// The Statues section, in the full backup: its own lists, statues, collections, tags and items.
const ExportStatuesSectionSchema = z.object({
  categories: z.array(ExportNamedSchema),
  makers: z.array(ExportNamedSchema),
  scales: z.array(ExportNamedSchema),
  statues: z.array(ExportStatueSchema),
  collections: z.array(ExportCollectionSchema),
  tags: z.array(ExportTagSchema),
  items: z.array(ExportItemSchema),
});

const ExportMediaTitleSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  categoryId: z.number().int().nullable(),
  type: z.enum(MEDIA_TYPES).nullable(),
  format: z.enum(MEDIA_FORMATS).nullable(),
  year: z.number().int().nullable(),
  images: z.array(ExportImageSchema),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

const ExportGameSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  categoryId: z.number().int().nullable(),
  platformId: z.number().int().nullable(),
  format: z.enum(GAME_FORMATS).nullable(),
  year: z.number().int().nullable(),
  images: z.array(ExportImageSchema),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

const ExportBookSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  categoryId: z.number().int().nullable(),
  authorId: z.number().int().nullable(),
  seriesId: z.number().int().nullable(),
  isbn: z.string().nullable(),
  format: z.enum(BOOK_FORMATS).nullable(),
  volumeNumber: z.number().int().nullable(),
  images: z.array(ExportImageSchema),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

// The Books section, in the full backup: its own lists, books, collections, tags and items.
const ExportBooksSectionSchema = z.object({
  categories: z.array(ExportNamedSchema),
  authors: z.array(ExportNamedSchema),
  series: z.array(ExportNamedSchema),
  books: z.array(ExportBookSchema),
  collections: z.array(ExportCollectionSchema),
  tags: z.array(ExportTagSchema),
  items: z.array(ExportItemSchema),
});

// The Media section, in the full backup: its categories, titles, collections, tags and items.
const ExportMediaSectionSchema = z.object({
  categories: z.array(ExportNamedSchema),
  titles: z.array(ExportMediaTitleSchema),
  collections: z.array(ExportCollectionSchema),
  tags: z.array(ExportTagSchema),
  items: z.array(ExportItemSchema),
});

// The Games section, in the full backup: its genres (categories), platforms, games, collections, tags and items.
const ExportGamesSectionSchema = z.object({
  categories: z.array(ExportNamedSchema),
  platforms: z.array(ExportNamedSchema),
  games: z.array(ExportGameSchema),
  collections: z.array(ExportCollectionSchema),
  tags: z.array(ExportTagSchema),
  items: z.array(ExportItemSchema),
});

const ExportLegoSetSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  categoryId: z.number().int().nullable(),
  setNumber: z.string().nullable(),
  pieceCount: z.number().int().nullable(),
  year: z.number().int().nullable(),
  images: z.array(ExportImageSchema),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

// The Lego section, in the full backup: its themes (categories), sets, collections, tags and items.
const ExportLegoSectionSchema = z.object({
  categories: z.array(ExportNamedSchema),
  sets: z.array(ExportLegoSetSchema),
  collections: z.array(ExportCollectionSchema),
  tags: z.array(ExportTagSchema),
  items: z.array(ExportItemSchema),
});

export const ExportResponseSchema = z
  .object({
    exportedAt: z.iso.datetime(),
    // Every section has a block of its own.
    funko: ExportFunkoSectionSchema,
    statues: ExportStatuesSectionSchema,
    media: ExportMediaSectionSchema,
    games: ExportGamesSectionSchema,
    lego: ExportLegoSectionSchema,
    books: ExportBooksSectionSchema,
  })
  .meta({ id: 'Export' });

const OptionalIdSchema = IdParamSchema.optional();

// The filters that narrow an entries export, one at most: the entries of one category, series, maker, scale,
// platform, author, collection or tag, or one entry.
export const EXPORT_SCOPE_FILTERS = [
  'categoryId',
  'seriesId',
  'makerId',
  'scaleId',
  'platformId',
  'authorId',
  'collectionId',
  'tagId',
  'entryId',
] as const;

export type ExportScopeFilter = (typeof EXPORT_SCOPE_FILTERS)[number];

// One section's entries (`section` is required), narrowed by one filter at most. No filter: every entry.
export const ExportEntriesQuerySchema = z
  .object({
    section: SectionSchema,
    categoryId: OptionalIdSchema,
    seriesId: OptionalIdSchema,
    makerId: OptionalIdSchema,
    scaleId: OptionalIdSchema,
    platformId: OptionalIdSchema,
    authorId: OptionalIdSchema,
    collectionId: OptionalIdSchema,
    tagId: OptionalIdSchema,
    entryId: OptionalIdSchema,
  })
  .refine((query) => EXPORT_SCOPE_FILTERS.filter((filter) => query[filter] !== undefined).length <= 1, {
    message: `Pick one of ${EXPORT_SCOPE_FILTERS.join(', ')}`,
  });

export type ExportEntriesQuery = z.infer<typeof ExportEntriesQuerySchema>;

export const EXPORT_SCOPE_KINDS = [
  'category',
  'series',
  'maker',
  'scale',
  'platform',
  'author',
  'collection',
  'tag',
  'entry',
] as const;

// One item in its readable form (names, not ids), as the CSV, spreadsheet and JSON exports show it.
const EntryExportItemSchema = z.object({
  collection: z.string(),
  quantity: z.number().int(),
  condition: z.enum(ITEM_CONDITIONS).nullable(),
  // In units (14.99), not cents.
  purchasePrice: z.number().nullable(),
  purchaseCurrency: z.string(),
  purchasedAt: z.string().nullable(),
  tags: z.array(z.string()),
  notes: z.string().nullable(),
});

// One entry in its readable form. Its section's own fields sit between `category` and `imageUrls`: a funko's
// number, series, type, isChase, exclusive and barcode; a statue's maker and scale; a book's author, series, volumeNumber,
// isbn and format; a title's type, format and year; a game's platform, format and year; a set's setNumber, pieceCount and year.
const EntryExportSchema = z.looseObject({
  id: z.number().int(),
  section: SectionSchema,
  name: z.string(),
  category: z.string().nullable(),
  // A full-size link to each image, main first. It opens for a signed-in browser.
  imageUrls: z.array(z.string()),
  items: z.array(EntryExportItemSchema),
});

export const EntriesExportResponseSchema = z
  .object({
    exportedAt: z.iso.datetime(),
    section: SectionSchema,
    // What the file was narrowed to; null for every entry of the section.
    scope: z.object({ kind: z.enum(EXPORT_SCOPE_KINDS), name: z.string() }).nullable(),
    entries: z.array(EntryExportSchema),
  })
  .meta({ id: 'EntriesExport' });

export type EntryExportItem = z.infer<typeof EntryExportItemSchema>;
export type EntryExport = z.infer<typeof EntryExportSchema>;
export type EntriesExportResponse = z.infer<typeof EntriesExportResponseSchema>;
export type ExportScopeKind = (typeof EXPORT_SCOPE_KINDS)[number];

// An entry's readable fields, its section's own by key.
export type EntryExportFields = {
  id: number;
  section: Section;
  name: string;
  category: string | null;
  details: Record<string, CellValue>;
  imageUrls: string[];
};

// One line of the flat exports: an entry and one of its items, or no item when it is in no collection.
// `itemId` tells two lines of the same item apart from two items (an item can sit under two tags).
export type EntryExportLine = { entry: EntryExportFields; item: EntryExportItem | null; itemId: number | null };

export const EXPORT_LIST_KINDS = [
  'categories',
  'series',
  'makers',
  'scales',
  'platforms',
  'authors',
  'collections',
  'tags',
] as const;
export type ExportListKind = (typeof EXPORT_LIST_KINDS)[number];

export const ExportListQuerySchema = z.object({
  // Whose list (required). A list the section does not have (Funko's makers) is empty.
  section: SectionSchema,
  // Also export the entries of every row (folded under it, the CSV's lines, or nested in the JSON).
  includeEntries: BooleanQuerySchema.default(false),
});

export type ExportListQuery = z.infer<typeof ExportListQuerySchema>;

// Each row is the list's own columns (name, counts, notes...), plus `entries` when they were asked for.
export const ListExportResponseSchema = z
  .object({
    exportedAt: z.iso.datetime(),
    section: SectionSchema,
    kind: z.enum(EXPORT_LIST_KINDS),
    includesEntries: z.boolean(),
    rows: z.array(
      z.looseObject({ id: z.number().int(), name: z.string(), entries: z.array(EntryExportSchema).optional() }),
    ),
  })
  .meta({ id: 'ListExport' });

export type ListExportResponse = z.infer<typeof ListExportResponseSchema>;
export type ExportResponse = z.infer<typeof ExportResponseSchema>;
export type ExportFunkoSection = z.infer<typeof ExportFunkoSectionSchema>;
export type ExportStatuesSection = z.infer<typeof ExportStatuesSectionSchema>;
export type ExportMediaSection = z.infer<typeof ExportMediaSectionSchema>;
export type ExportGamesSection = z.infer<typeof ExportGamesSectionSchema>;
export type ExportLegoSection = z.infer<typeof ExportLegoSectionSchema>;
export type ExportBooksSection = z.infer<typeof ExportBooksSectionSchema>;

// One stored image as the image export lists it: no file, only what it is and links to it.
const ImageExportSchema = z.object({
  // The entry it belongs to (any section); null for a loose file. The code is what tells the entry apart in its
  // section, as on `GET /images`: a funko's number, a Lego set's number, a book's ISBN; null for the others.
  entryId: z.number().int().nullable(),
  entrySection: SectionSchema.nullable(),
  entryName: z.string().nullable(),
  entryCode: z.string().nullable(),
  fileName: z.string(),
  // Its entry's first image; a loose file (no entry) is never main.
  isMain: z.boolean(),
  width: z.number().int().nullable(),
  height: z.number().int().nullable(),
  sizeBytes: z.number().int(),
  uploadedAt: z.iso.datetime(),
  // Absolute links to the three sizes; null when that file is missing on disk.
  url: z.string().nullable(),
  mediumUrl: z.string().nullable(),
  smallUrl: z.string().nullable(),
});

export const ImagesExportResponseSchema = z
  .object({ exportedAt: z.iso.datetime(), images: z.array(ImageExportSchema) })
  .meta({ id: 'ImagesExport' });

export type ImageExport = z.infer<typeof ImageExportSchema>;
export type ImagesExportResponse = z.infer<typeof ImagesExportResponseSchema>;
