// A title is an entry of the Media section (`entries`) with its `media_details` row; inside this module its entry id
// is called the title id.
import type { Prisma } from '../../generated/prisma/client.ts';
import { entryListOrderBy, entryListWhere, type SectionWordConditions } from '../../lib/entryFilters.ts';
import { containsText } from '../../lib/likePatterns.ts';
import { toOrderDirection, toSkipTake } from '../../lib/pagination.ts';
import { prisma, reloadIfUpdated } from '../../lib/prisma.ts';
import { MEDIA_SECTION } from '../../lib/sections.ts';
import type { MediaFormat, MediaType } from './media.type.ts';
import type { CreateMediaTitle, ListMediaTitlesQuery, UpdateMediaTitle } from './media.schema.ts';

const NAMED_SELECT = { select: { id: true, name: true } } as const;

const MEDIA_ENTRY_WHERE = {
  section: MEDIA_SECTION,
  mediaDetails: { isNot: null },
} as const satisfies Prisma.EntryWhereInput;

const MEDIA_TITLE_SELECT = {
  id: true,
  name: true,
  category: NAMED_SELECT,
  mediaDetails: { select: { type: true, format: true, year: true, platform: NAMED_SELECT } },
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.EntrySelect;

type SelectedTitle = Prisma.EntryGetPayload<{ select: typeof MEDIA_TITLE_SELECT }>;

type NamedRow = { id: number; name: string };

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

const NAME_ORDER = { name: 'asc' } as const;
const ID_ORDER = { id: 'asc' } as const;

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

// The year sort keeps titles with no year last in both directions, then goes by name.
function buildListOrderBy({ sorting_fields, direction }: ListMediaTitlesQuery): Prisma.EntryOrderByWithRelationInput[] {
  if (sorting_fields !== 'YEAR') return entryListOrderBy(sorting_fields, direction);

  const yearOrder = { mediaDetails: { year: { sort: toOrderDirection(direction), nulls: 'last' } } } as const;

  return [yearOrder, NAME_ORDER, ID_ORDER];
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
  create: async ({ name, categoryId, type, format, platformId, year }: CreateMediaTitle): Promise<MediaTitleRow> => {
    const created = await prisma.entry.create({
      data: { section: MEDIA_SECTION, name, categoryId, mediaDetails: { create: { type, format, platformId, year } } },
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
