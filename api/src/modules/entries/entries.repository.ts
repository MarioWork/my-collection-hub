// What every section's entries share: their images' first one, the collections they are in, a summary, and
// deleting one with its items.
import type { Prisma } from '../../generated/prisma/client.ts';
import { onlyCopyInWhere } from '../../lib/entryCopies.ts';
import { deletedIdOrUndefined, prisma } from '../../lib/prisma.ts';
import type { Section } from '../../lib/sections.ts';

const PRIMARY_IMAGE_SELECT = {
  entryId: true,
  fileKey: true,
  placeholder: true,
  width: true,
  height: true,
} as const satisfies Prisma.EntryImageSelect;

const ENTRY_COLLECTION_SELECT = {
  entryId: true,
  collection: { select: { id: true, name: true } },
} as const satisfies Prisma.CollectionItemSelect;

const SUMMARY_SELECT = {
  id: true,
  section: true,
  name: true,
  category: { select: { id: true, name: true } },
} as const satisfies Prisma.EntrySelect;

const NAMED_SELECT = { select: { id: true, name: true } } as const;

// Every section's details row of an entry; only its own section's is there.
const DETAILS_SELECT = {
  id: true,
  section: true,
  funkoDetails: { select: { number: true, type: true, isChase: true, exclusive: true, series: NAMED_SELECT } },
  statueDetails: { select: { maker: NAMED_SELECT, scale: NAMED_SELECT } },
  bookDetails: { select: { format: true, volumeNumber: true, author: NAMED_SELECT, series: NAMED_SELECT } },
  mediaDetails: { select: { type: true, format: true, year: true } },
  gameDetails: { select: { format: true, year: true, platform: NAMED_SELECT } },
  legoDetails: { select: { setNumber: true, pieceCount: true, year: true } },
} as const satisfies Prisma.EntrySelect;

const NAME_ORDER = [{ name: 'asc' }, { id: 'asc' }] as const satisfies Prisma.EntryOrderByWithRelationInput[];

export type PrimaryImageRow = Prisma.EntryImageGetPayload<{ select: typeof PRIMARY_IMAGE_SELECT }>;

export type EntryCollectionRow = { id: number; name: string };

export type EntryNameRow = { id: number; name: string; section: Section };

export type EntrySummaryRow = Prisma.EntryGetPayload<{ select: typeof SUMMARY_SELECT }>;

export type EntryDetailsRow = Prisma.EntryGetPayload<{ select: typeof DETAILS_SELECT }>;

function groupByEntryId<Row extends { entryId: number }>(rows: Row[]): Map<number, Row[]> {
  const grouped = new Map<number, Row[]>();

  for (const row of rows) {
    const bucket = grouped.get(row.entryId) ?? [];

    bucket.push(row);
    grouped.set(row.entryId, bucket);
  }

  return grouped;
}

export const entriesRepository = {
  sectionOf: async (id: number): Promise<Section | undefined> =>
    (await prisma.entry.findUnique({ where: { id }, select: { section: true } }))?.section,

  summariesByIds: (ids: number[]): Promise<EntrySummaryRow[]> =>
    prisma.entry.findMany({ where: { id: { in: ids } }, select: SUMMARY_SELECT }),

  // Each entry's details rows: a page's worth in one query.
  detailsByIds: (ids: number[]): Promise<EntryDetailsRow[]> =>
    prisma.entry.findMany({ where: { id: { in: ids } }, select: DETAILS_SELECT }),

  // The lowest-positioned image of each entry, one query for the whole page.
  primaryImagesByEntryIds: async (entryIds: number[]): Promise<Map<number, PrimaryImageRow>> => {
    if (entryIds.length === 0) return new Map();

    const images = await prisma.entryImage.findMany({
      where: { entryId: { in: entryIds } },
      select: PRIMARY_IMAGE_SELECT,
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    });
    const grouped = groupByEntryId(images);

    return new Map([...grouped].flatMap(([entryId, rows]) => (rows[0] ? [[entryId, rows[0]]] : [])));
  },

  // Which collections each entry is in, by name.
  collectionsByEntryIds: async (entryIds: number[]): Promise<Map<number, EntryCollectionRow[]>> => {
    if (entryIds.length === 0) return new Map();

    const items = await prisma.collectionItem.findMany({
      where: { entryId: { in: entryIds } },
      select: ENTRY_COLLECTION_SELECT,
      orderBy: { collection: { name: 'asc' } },
    });
    const grouped = groupByEntryId(items.map(({ entryId, collection }) => ({ entryId, ...collection })));

    return new Map([...grouped].map(([entryId, rows]) => [entryId, rows.map(({ id, name }) => ({ id, name }))]));
  },

  // The section of each collection that exists, by id.
  collectionSectionsByIds: async (ids: number[]): Promise<Map<number, Section>> => {
    const rows = await prisma.collection.findMany({ where: { id: { in: ids } }, select: { id: true, section: true } });

    return new Map(rows.map((row) => [row.id, row.section]));
  },

  // The entries whose only copy is in that collection (an entry has at most one item per collection), by name.
  // `entryIds` narrows it to those entries.
  onlyCopiesIn: (collectionId: number, entryIds?: number[]): Promise<EntryNameRow[]> =>
    prisma.entry.findMany({
      where: {
        id: entryIds ? { in: entryIds } : undefined,
        ...onlyCopyInWhere(collectionId),
      },
      select: { id: true, name: true, section: true },
      orderBy: [...NAME_ORDER],
    }),

  // Its collection items go first (their tags cascade), then the entry (its details and image rows cascade), all or
  // nothing. Only an entry of that section.
  deleteWithItems: (id: number, section: Section): Promise<{ id: number } | undefined> =>
    prisma.$transaction(async (tx) => {
      await tx.collectionItem.deleteMany({ where: { entryId: id, entry: { section } } });

      const write = await tx.entry.deleteMany({ where: { id, section } });

      return deletedIdOrUndefined(id, write);
    }),
};
