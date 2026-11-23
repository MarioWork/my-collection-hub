import { z } from 'zod';
import { IdParamSchema } from '../../lib/ids.ts';
import { BOOK_FORMATS } from '../books/books.type.ts';
import { ITEM_CONDITIONS } from '../collections/collections.type.ts';
import { FUNKO_TYPES } from '../funkos/funkos.type.ts';
import { MEDIA_FORMATS, MEDIA_TYPES } from '../media/media.type.ts';
import { BooleanQuerySchema } from '../../lib/queryParams.ts';

const ExportCategorySchema = z.object({ id: z.number().int(), name: z.string() });

const ExportSeriesSchema = z.object({ id: z.number().int(), name: z.string() });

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
  funkoId: z.number().int(),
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

const ExportNamedSchema = z.object({ id: z.number().int(), name: z.string() });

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

// An item of any section other than Funko names its entry.
const ExportEntryItemSchema = ExportItemSchema.omit({ funkoId: true }).extend({ entryId: z.number().int() });

// The Statues section, in the full backup: its own lists, statues, collections, tags and items.
const ExportStatuesSectionSchema = z.object({
  categories: z.array(ExportNamedSchema),
  makers: z.array(ExportNamedSchema),
  scales: z.array(ExportNamedSchema),
  statues: z.array(ExportStatueSchema),
  collections: z.array(ExportCollectionSchema),
  tags: z.array(ExportTagSchema),
  items: z.array(ExportEntryItemSchema),
});

const ExportMediaTitleSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  categoryId: z.number().int().nullable(),
  type: z.enum(MEDIA_TYPES).nullable(),
  format: z.enum(MEDIA_FORMATS).nullable(),
  platformId: z.number().int().nullable(),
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
  items: z.array(ExportEntryItemSchema),
});

// The Media section, in the full backup: its own lists, titles, collections, tags and items.
const ExportMediaSectionSchema = z.object({
  categories: z.array(ExportNamedSchema),
  platforms: z.array(ExportNamedSchema),
  titles: z.array(ExportMediaTitleSchema),
  collections: z.array(ExportCollectionSchema),
  tags: z.array(ExportTagSchema),
  items: z.array(ExportEntryItemSchema),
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
  items: z.array(ExportEntryItemSchema),
});

export const ExportResponseSchema = z
  .object({
    exportedAt: z.iso.datetime(),
    categories: z.array(ExportCategorySchema),
    series: z.array(ExportSeriesSchema),
    funkos: z.array(ExportFunkoSchema),
    collections: z.array(ExportCollectionSchema),
    tags: z.array(ExportTagSchema),
    items: z.array(ExportItemSchema),
    // Every other built section has a block of its own.
    statues: ExportStatuesSectionSchema,
    media: ExportMediaSectionSchema,
    lego: ExportLegoSectionSchema,
    books: ExportBooksSectionSchema,
  })
  .meta({ id: 'Export' });

const OptionalIdSchema = IdParamSchema.optional();

// One filter at most: the funkos of one category, series, collection or tag, or one funko. None: every funko.
export const ExportFunkosQuerySchema = z
  .object({
    categoryId: OptionalIdSchema,
    seriesId: OptionalIdSchema,
    collectionId: OptionalIdSchema,
    tagId: OptionalIdSchema,
    funkoId: OptionalIdSchema,
  })
  .refine((query) => Object.values(query).filter((value) => value !== undefined).length <= 1, {
    message: 'Pick one of categoryId, seriesId, collectionId, tagId or funkoId',
  });

export type ExportFunkosQuery = z.infer<typeof ExportFunkosQuerySchema>;

export const EXPORT_SCOPE_KINDS = ['category', 'series', 'collection', 'tag', 'funko'] as const;

// One funko in its readable form (names, not ids), as the CSV, spreadsheet and JSON exports show it.
const FunkoExportItemSchema = z.object({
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

const FunkoExportFieldsSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  number: z.string(),
  category: z.string(),
  series: z.string(),
  type: z.enum(FUNKO_TYPES),
  isChase: z.boolean(),
  exclusive: z.string(),
  // A full-size link to each image, main first. It opens for a signed-in browser.
  imageUrls: z.array(z.string()),
});

const FunkoExportSchema = FunkoExportFieldsSchema.extend({ items: z.array(FunkoExportItemSchema) });

export const FunkosExportResponseSchema = z
  .object({
    exportedAt: z.iso.datetime(),
    // What the file was narrowed to; null for every funko.
    scope: z.object({ kind: z.enum(EXPORT_SCOPE_KINDS), name: z.string() }).nullable(),
    funkos: z.array(FunkoExportSchema),
  })
  .meta({ id: 'FunkosExport' });

export type FunkoExportItem = z.infer<typeof FunkoExportItemSchema>;
export type FunkoExportFields = z.infer<typeof FunkoExportFieldsSchema>;
export type FunkoExport = z.infer<typeof FunkoExportSchema>;
export type FunkosExportResponse = z.infer<typeof FunkosExportResponseSchema>;
export type ExportScopeKind = (typeof EXPORT_SCOPE_KINDS)[number];
// One line of the flat exports: a funko and one of its items, or no item when it is in no collection.
// `itemId` tells two lines of the same item apart from two items (an item can sit under two tags).
export type FunkoExportLine = { funko: FunkoExportFields; item: FunkoExportItem | null; itemId: number | null };

export const EXPORT_LIST_KINDS = ['categories', 'series', 'collections', 'tags'] as const;
export type ExportListKind = (typeof EXPORT_LIST_KINDS)[number];

export const ExportListQuerySchema = z.object({
  // Also export the funkos of every entry (a second sheet, the CSV's lines, or nested in the JSON).
  includeFunkos: BooleanQuerySchema.default(false),
});

export type ExportListQuery = z.infer<typeof ExportListQuerySchema>;

// Each entry is the list's own columns (name, counts, notes...), plus `funkos` when they were asked for.
export const ListExportResponseSchema = z
  .object({
    exportedAt: z.iso.datetime(),
    kind: z.enum(EXPORT_LIST_KINDS),
    includesFunkos: z.boolean(),
    entries: z.array(
      z.looseObject({ id: z.number().int(), name: z.string(), funkos: z.array(FunkoExportSchema).optional() }),
    ),
  })
  .meta({ id: 'ListExport' });

export type ListExportResponse = z.infer<typeof ListExportResponseSchema>;
export type ExportResponse = z.infer<typeof ExportResponseSchema>;
export type ExportFunko = z.infer<typeof ExportFunkoSchema>;
export type ExportItem = z.infer<typeof ExportItemSchema>;
export type ExportStatuesSection = z.infer<typeof ExportStatuesSectionSchema>;
export type ExportMediaSection = z.infer<typeof ExportMediaSectionSchema>;
export type ExportLegoSection = z.infer<typeof ExportLegoSectionSchema>;
export type ExportBooksSection = z.infer<typeof ExportBooksSectionSchema>;

// One stored image as the image export lists it: no file, only what it is and links to it.
const ImageExportSchema = z.object({
  // The entry it belongs to (any section); null for a loose file. The number is a funko's, empty for other entries.
  entryId: z.number().int().nullable(),
  entryName: z.string().nullable(),
  entryNumber: z.string().nullable(),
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
