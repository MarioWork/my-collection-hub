import type { Prisma } from '../../generated/prisma/client.ts';
import { prisma } from '../../lib/prisma.ts';
import type { Section } from '../../lib/sections.ts';
import { BOOKS_ENTRY_WHERE } from '../books/books.type.ts';
import { FUNKO_ENTRY_WHERE } from '../funkos/funkos.type.ts';
import { LEGO_ENTRY_WHERE } from '../lego/lego.type.ts';
import { MEDIA_ENTRY_WHERE } from '../media/media.type.ts';
import { GAMES_ENTRY_WHERE } from '../games/games.type.ts';
import { STATUES_ENTRY_WHERE } from '../statues/statues.type.ts';

const NAME_SELECT = { id: true, name: true } as const;

// The backup's funkos: the Funko section's entries with their details (FUNKO_ENTRY_WHERE).
const FUNKO_SELECT = {
  id: true,
  name: true,
  categoryId: true,
  funkoDetails: {
    select: { number: true, type: true, seriesId: true, isChase: true, exclusive: true, barcode: true },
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
const BY_ENTRY_AND_POSITION: Prisma.EntryImageOrderByWithRelationInput[] = [{ entryId: 'asc' }, { position: 'asc' }];

// Any section's entry with every details table (only its own section's is set), for the readable exports.
const ENTRY_SELECT = {
  id: true,
  section: true,
  name: true,
  categoryId: true,
  funkoDetails: { select: { number: true, type: true, seriesId: true, isChase: true, exclusive: true, barcode: true } },
  statueDetails: { select: { makerId: true, scaleId: true } },
  mediaDetails: { select: { type: true, format: true, year: true } },
  gameDetails: { select: { platformId: true, format: true, year: true } },
  legoDetails: { select: { setNumber: true, pieceCount: true, year: true } },
  bookDetails: { select: { authorId: true, seriesId: true, isbn: true, format: true, volumeNumber: true } },
} as const satisfies Prisma.EntrySelect;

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
  mediaDetails: { select: { type: true, format: true, year: true } },
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.EntrySelect;

const GAME_SELECT = {
  id: true,
  name: true,
  categoryId: true,
  gameDetails: { select: { platformId: true, format: true, year: true } },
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

// One entry of any section with its details, as the readable exports read it.
export type ExportEntryRow = Prisma.EntryGetPayload<{ select: typeof ENTRY_SELECT }>;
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

  // Every entry of one section, with its details.
  entries: (section: Section) => prisma.entry.findMany({ where: { section }, select: ENTRY_SELECT, orderBy: BY_ID }),

  // The images of one section's entries, each entry's main image first.
  images: (section: Section) =>
    prisma.entryImage.findMany({ where: { entry: { section } }, select: IMAGE_SELECT, orderBy: BY_ENTRY_AND_POSITION }),

  // The items of one section's entries.
  items: (section: Section) =>
    prisma.collectionItem.findMany({ where: { entry: { section } }, select: ITEM_SELECT, orderBy: BY_ID }),

  collections: (section: Section) =>
    prisma.collection.findMany({ where: { section }, select: COLLECTION_SELECT, orderBy: BY_ID }),

  tags: (section: Section) => prisma.tag.findMany({ where: { section }, select: TAG_SELECT, orderBy: BY_ID }),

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
      year: mediaDetails?.year ?? null,
    }));
  },

  // One flat row per game: the entry's columns and its details'.
  games: async () => {
    const entries = await prisma.entry.findMany({ where: GAMES_ENTRY_WHERE, select: GAME_SELECT, orderBy: BY_ID });

    return entries.map(({ gameDetails, ...entry }) => ({
      ...entry,
      platformId: gameDetails?.platformId ?? null,
      format: gameDetails?.format ?? null,
      year: gameDetails?.year ?? null,
    }));
  },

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

  itemTags: async () => {
    const rows = await prisma.collectionItemTag.findMany({
      select: ITEM_TAG_SELECT,
      orderBy: [{ collectionItemId: 'asc' }, { tagId: 'asc' }],
    });

    return rows.map(({ collectionItemId, tagId }) => ({ itemId: collectionItemId, tagId }));
  },
};
