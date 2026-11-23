import type { Prisma } from '../../generated/prisma/client.ts';
import { prisma } from '../../lib/prisma.ts';
import type { Section } from '../../lib/sections.ts';
import { BOOKS_ENTRY_WHERE } from '../books/books.type.ts';
import { FUNKO_ENTRY_WHERE } from '../funkos/funkos.type.ts';
import { LEGO_ENTRY_WHERE } from '../lego/lego.type.ts';
import { MEDIA_ENTRY_WHERE } from '../media/media.type.ts';
import { STATUES_ENTRY_WHERE } from '../statues/statues.type.ts';

const NAME_SELECT = { id: true, name: true } as const;

// The export covers the Funko section: its entries with their details (FUNKO_ENTRY_WHERE), and the images and items
// of those entries.
const FUNKO_SELECT = {
  id: true,
  name: true,
  categoryId: true,
  funkoDetails: {
    select: { number: true, type: true, seriesId: true, isChase: true, exclusive: true },
  },
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.EntrySelect;

const IMAGE_SELECT = {
  id: true,
  entryId: true,
  fileKey: true,
  position: true,
} as const satisfies Prisma.EntryImageSelect;

const COLLECTION_SELECT = {
  id: true,
  name: true,
  notes: true,
  isDefault: true,
} as const satisfies Prisma.CollectionSelect;

const TAG_SELECT = { id: true, name: true, notes: true } as const satisfies Prisma.TagSelect;

const ITEM_SELECT = {
  id: true,
  collectionId: true,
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

const ITEM_TAG_SELECT = { collectionItemId: true, tagId: true } as const satisfies Prisma.CollectionItemTagSelect;

const BY_ID = { id: 'asc' } as const;

const STATUE_SELECT = {
  id: true,
  name: true,
  categoryId: true,
  statueDetails: { select: { makerId: true, scaleId: true } },
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.EntrySelect;

const MEDIA_TITLE_SELECT = {
  id: true,
  name: true,
  categoryId: true,
  mediaDetails: { select: { type: true, format: true, platformId: true, year: true } },
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.EntrySelect;

const LEGO_SET_SELECT = {
  id: true,
  name: true,
  categoryId: true,
  legoDetails: { select: { setNumber: true, pieceCount: true, year: true } },
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.EntrySelect;

const BOOK_SELECT = {
  id: true,
  name: true,
  categoryId: true,
  bookDetails: { select: { authorId: true, seriesId: true, isbn: true, format: true, volumeNumber: true } },
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.EntrySelect;

// One item or image of any section's entry, as the export reads it.
export type ExportEntryItemRow = Prisma.CollectionItemGetPayload<{ select: typeof ITEM_SELECT }>;
export type ExportEntryImageRow = Prisma.EntryImageGetPayload<{ select: typeof IMAGE_SELECT }>;

// Explicit columns, ordered by id so two exports of the same data are byte-identical. The lists are one section's.
export const exportRepository = {
  categories: (section: Section) =>
    prisma.category.findMany({ where: { section }, select: NAME_SELECT, orderBy: BY_ID }),

  series: (section: Section) => prisma.series.findMany({ where: { section }, select: NAME_SELECT, orderBy: BY_ID }),

  // One flat row per funko: the entry's columns and its details'.
  funkos: async () => {
    const entries = await prisma.entry.findMany({ where: FUNKO_ENTRY_WHERE, select: FUNKO_SELECT, orderBy: BY_ID });

    // A funko always has a category (a check in the database); the guard only narrows the type.
    return entries.flatMap(({ funkoDetails, categoryId, ...entry }) =>
      funkoDetails && categoryId !== null ? [{ ...entry, categoryId, ...funkoDetails }] : [],
    );
  },

  images: async () => {
    const images = await prisma.entryImage.findMany({
      where: { entry: FUNKO_ENTRY_WHERE },
      select: IMAGE_SELECT,
      orderBy: [{ entryId: 'asc' }, { position: 'asc' }],
    });

    return images.map(({ entryId, ...image }) => ({ ...image, funkoId: entryId }));
  },

  collections: (section: Section) =>
    prisma.collection.findMany({ where: { section }, select: COLLECTION_SELECT, orderBy: BY_ID }),

  tags: (section: Section) => prisma.tag.findMany({ where: { section }, select: TAG_SELECT, orderBy: BY_ID }),

  items: async () => {
    const items = await prisma.collectionItem.findMany({
      where: { entry: FUNKO_ENTRY_WHERE },
      select: ITEM_SELECT,
      orderBy: BY_ID,
    });

    return items.map(({ entryId, ...item }) => ({ ...item, funkoId: entryId }));
  },

  makers: (section: Section) => prisma.maker.findMany({ where: { section }, select: NAME_SELECT, orderBy: BY_ID }),

  scales: (section: Section) => prisma.scale.findMany({ where: { section }, select: NAME_SELECT, orderBy: BY_ID }),

  // One flat row per statue: the entry's columns and its details'.
  statues: async () => {
    const entries = await prisma.entry.findMany({ where: STATUES_ENTRY_WHERE, select: STATUE_SELECT, orderBy: BY_ID });

    return entries.map(({ statueDetails, ...entry }) => ({
      ...entry,
      makerId: statueDetails?.makerId ?? null,
      scaleId: statueDetails?.scaleId ?? null,
    }));
  },

  statueImages: () =>
    prisma.entryImage.findMany({
      where: { entry: STATUES_ENTRY_WHERE },
      select: IMAGE_SELECT,
      orderBy: [{ entryId: 'asc' }, { position: 'asc' }],
    }),

  statueItems: () =>
    prisma.collectionItem.findMany({ where: { entry: STATUES_ENTRY_WHERE }, select: ITEM_SELECT, orderBy: BY_ID }),

  platforms: (section: Section) =>
    prisma.platform.findMany({ where: { section }, select: NAME_SELECT, orderBy: BY_ID }),

  // One flat row per title: the entry's columns and its details'.
  mediaTitles: async () => {
    const entries = await prisma.entry.findMany({
      where: MEDIA_ENTRY_WHERE,
      select: MEDIA_TITLE_SELECT,
      orderBy: BY_ID,
    });

    return entries.map(({ mediaDetails, ...entry }) => ({
      ...entry,
      type: mediaDetails?.type ?? null,
      format: mediaDetails?.format ?? null,
      platformId: mediaDetails?.platformId ?? null,
      year: mediaDetails?.year ?? null,
    }));
  },

  mediaImages: () =>
    prisma.entryImage.findMany({
      where: { entry: MEDIA_ENTRY_WHERE },
      select: IMAGE_SELECT,
      orderBy: [{ entryId: 'asc' }, { position: 'asc' }],
    }),

  mediaItems: () =>
    prisma.collectionItem.findMany({ where: { entry: MEDIA_ENTRY_WHERE }, select: ITEM_SELECT, orderBy: BY_ID }),

  authors: (section: Section) => prisma.author.findMany({ where: { section }, select: NAME_SELECT, orderBy: BY_ID }),

  // One flat row per book: the entry's columns and its details'.
  books: async () => {
    const entries = await prisma.entry.findMany({ where: BOOKS_ENTRY_WHERE, select: BOOK_SELECT, orderBy: BY_ID });

    return entries.map(({ bookDetails, ...entry }) => ({
      ...entry,
      authorId: bookDetails?.authorId ?? null,
      seriesId: bookDetails?.seriesId ?? null,
      isbn: bookDetails?.isbn ?? null,
      format: bookDetails?.format ?? null,
      volumeNumber: bookDetails?.volumeNumber ?? null,
    }));
  },

  bookImages: () =>
    prisma.entryImage.findMany({
      where: { entry: BOOKS_ENTRY_WHERE },
      select: IMAGE_SELECT,
      orderBy: [{ entryId: 'asc' }, { position: 'asc' }],
    }),

  bookItems: () =>
    prisma.collectionItem.findMany({ where: { entry: BOOKS_ENTRY_WHERE }, select: ITEM_SELECT, orderBy: BY_ID }),

  // One flat row per Lego set: the entry's columns and its details'.
  legoSets: async () => {
    const entries = await prisma.entry.findMany({ where: LEGO_ENTRY_WHERE, select: LEGO_SET_SELECT, orderBy: BY_ID });

    return entries.map(({ legoDetails, ...entry }) => ({
      ...entry,
      setNumber: legoDetails?.setNumber ?? null,
      pieceCount: legoDetails?.pieceCount ?? null,
      year: legoDetails?.year ?? null,
    }));
  },

  legoImages: () =>
    prisma.entryImage.findMany({
      where: { entry: LEGO_ENTRY_WHERE },
      select: IMAGE_SELECT,
      orderBy: [{ entryId: 'asc' }, { position: 'asc' }],
    }),

  legoItems: () =>
    prisma.collectionItem.findMany({ where: { entry: LEGO_ENTRY_WHERE }, select: ITEM_SELECT, orderBy: BY_ID }),

  itemTags: async () => {
    const rows = await prisma.collectionItemTag.findMany({
      select: ITEM_TAG_SELECT,
      orderBy: [{ collectionItemId: 'asc' }, { tagId: 'asc' }],
    });

    return rows.map(({ collectionItemId, tagId }) => ({ itemId: collectionItemId, tagId }));
  },
};
