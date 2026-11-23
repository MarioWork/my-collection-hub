import type { Prisma } from '../../generated/prisma/client.ts';
import { prisma } from '../../lib/prisma.ts';
import type { Section } from '../../lib/sections.ts';
import { FUNKO_ENTRY_WHERE } from '../funkos/funkos.type.ts';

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

// Explicit columns, ordered by id so two exports of the same data are byte-identical. The lists are one section's.
export const exportRepository = {
  categories: (section: Section) =>
    prisma.category.findMany({ where: { section }, select: NAME_SELECT, orderBy: BY_ID }),

  series: (section: Section) => prisma.series.findMany({ where: { section }, select: NAME_SELECT, orderBy: BY_ID }),

  // One flat row per funko: the entry's columns and its details'.
  funkos: async () => {
    const entries = await prisma.entry.findMany({ where: FUNKO_ENTRY_WHERE, select: FUNKO_SELECT, orderBy: BY_ID });

    return entries.flatMap(({ funkoDetails, ...entry }) => (funkoDetails ? [{ ...entry, ...funkoDetails }] : []));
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

  itemTags: async () => {
    const rows = await prisma.collectionItemTag.findMany({
      select: ITEM_TAG_SELECT,
      orderBy: [{ collectionItemId: 'asc' }, { tagId: 'asc' }],
    });

    return rows.map(({ collectionItemId, tagId }) => ({ itemId: collectionItemId, tagId }));
  },
};
