// A title is an entry of the Media section (`entries`) with its `media_details` row; inside this module its entry id
// is called the title id.
import type { Prisma } from '../../generated/prisma/client.ts';
import {
  entryListWhere,
  NAMED_SELECT,
  sectionListOrderBy,
  type NamedRow,
  type SectionWordConditions,
} from '../../lib/entryFilters.ts';
import { firstCopiesCreate } from '../../lib/entryCopies.ts';
import { containsText } from '../../lib/likePatterns.ts';
import { toSkipTake } from '../../lib/pagination.ts';
import { prisma, reloadIfUpdated } from '../../lib/prisma.ts';
import { MEDIA_SECTION } from '../../lib/sections.ts';
import { MEDIA_ENTRY_WHERE, type MediaFormat, type MediaType } from './media.type.ts';
import type { CreateMediaTitle, ListMediaTitlesQuery, MediaSortField, UpdateMediaTitle } from './media.schema.ts';

const MEDIA_TITLE_SELECT = {
  id: true,
  name: true,
  category: NAMED_SELECT,
  mediaDetails: { select: { type: true, format: true, year: true, platform: NAMED_SELECT } },
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.EntrySelect;

type SelectedTitle = Prisma.EntryGetPayload<{ select: typeof MEDIA_TITLE_SELECT }>;

export type MediaTitleRow = {
  id: number;
  name: string;
  category: NamedRow | null;
  type: MediaType | null;
  format: MediaFormat | null;
  platform: NamedRow | null;
  year: number | null;
  createdAt: Date;
  updatedAt: Date;
};

// The details columns, apart from the shared entry ones.
type DetailFields = Pick<UpdateMediaTitle, 'type' | 'format' | 'platformId' | 'year'>;

// The detail columns a list can sort by.
type DetailSortField = Extract<MediaSortField, 'YEAR'>;

const DETAIL_SORT_COLUMNS: Record<DetailSortField, keyof Prisma.MediaDetailsOrderByWithRelationInput> = {
  YEAR: 'year',
};

function toRow({ mediaDetails, ...entry }: SelectedTitle): MediaTitleRow {
  return {
    ...entry,
    type: mediaDetails?.type ?? null,
    format: mediaDetails?.format ?? null,
    platform: mediaDetails?.platform ?? null,
    year: mediaDetails?.year ?? null,
  };
}

// What one search word may hit besides the shared fields: the platform's name.
const mediaWordConditions: SectionWordConditions = (word) => [
  { mediaDetails: { is: { platform: { is: { name: containsText(word) } } } } },
];

function detailFilters({ type, format, platformId }: ListMediaTitlesQuery): Prisma.EntryWhereInput[] {
  const filters: Prisma.EntryWhereInput[] = [];

  if (type) filters.push({ mediaDetails: { is: { type: { in: type } } } });
  if (format) filters.push({ mediaDetails: { is: { format: { in: format } } } });
  if (platformId) filters.push({ mediaDetails: { is: { platformId: { in: platformId } } } });

  return filters;
}

function buildListWhere(query: ListMediaTitlesQuery): Prisma.EntryWhereInput {
  const shared = entryListWhere({ ...query, section: MEDIA_SECTION }, mediaWordConditions);

  return { AND: [shared, MEDIA_ENTRY_WHERE, ...detailFilters(query)] };
}

// Titles with no year go last either way (lib/entryFilters.ts).
function buildListOrderBy({ sorting_fields, direction }: ListMediaTitlesQuery): Prisma.EntryOrderByWithRelationInput[] {
  return sectionListOrderBy(sorting_fields, direction, (field: DetailSortField, order) => ({
    mediaDetails: { [DETAIL_SORT_COLUMNS[field]]: order },
  }));
}

async function findById(id: number): Promise<MediaTitleRow | undefined> {
  const title = await prisma.entry.findFirst({ where: { id, ...MEDIA_ENTRY_WHERE }, select: MEDIA_TITLE_SELECT });

  return title ? toRow(title) : undefined;
}

export const mediaRepository = {
  findById,

  list: async (query: ListMediaTitlesQuery): Promise<{ data: MediaTitleRow[]; totalResultNumber: number }> => {
    const where = buildListWhere(query);
    const [rows, totalResultNumber] = await prisma.$transaction([
      prisma.entry.findMany({
        where,
        select: MEDIA_TITLE_SELECT,
        orderBy: buildListOrderBy(query),
        ...toSkipTake(query),
      }),
      prisma.entry.count({ where }),
    ]);

    return { data: rows.map(toRow), totalResultNumber };
  },

  // The entry and its details in one write.
  create: async ({ name, categoryId, collectionIds, copies, ...details }: CreateMediaTitle): Promise<MediaTitleRow> => {
    const detailFields: DetailFields = details;

    const created = await prisma.entry.create({
      data: {
        section: MEDIA_SECTION,
        name,
        categoryId,
        mediaDetails: { create: detailFields },
        collectionItems: firstCopiesCreate(collectionIds, copies),
      },
      select: MEDIA_TITLE_SELECT,
    });

    return toRow(created);
  },

  // Both rows in one transaction. The entry's `updatedAt` moves even when only details change: it is the title's.
  update: async (
    id: number,
    { name, categoryId, ...details }: UpdateMediaTitle,
  ): Promise<MediaTitleRow | undefined> => {
    const detailFields: DetailFields = details;

    const write = await prisma.$transaction(async (tx) => {
      const entryWrite = await tx.entry.updateMany({
        where: { id, ...MEDIA_ENTRY_WHERE },
        data: { name, categoryId, updatedAt: new Date() },
      });

      if (entryWrite.count > 0) await tx.mediaDetails.updateMany({ where: { entryId: id }, data: detailFields });

      return entryWrite;
    });

    return reloadIfUpdated(write, () => findById(id));
  },
};
