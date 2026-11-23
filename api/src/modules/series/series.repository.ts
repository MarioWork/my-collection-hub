import { containsText } from '../../lib/likePatterns.ts';
import type { Prisma } from '../../generated/prisma/client.ts';
import { toOrderDirection, toSkipTake } from '../../lib/pagination.ts';
import { deletedIdOrUndefined, prisma, reloadIfUpdated } from '../../lib/prisma.ts';
import type { Section } from '../../lib/sections.ts';
import type { CreateSeries, SeriesSortField, ListSeriesQuery, UpdateSeries } from './series.schema.ts';

// The count of entries using it (funkos, or books for a Books series; the wire name predates sections) comes along,
// so a series nobody uses still lists with 0.
const SERIES_SELECT = {
  id: true,
  section: true,
  name: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { funkoDetails: true, bookDetails: true } },
} as const satisfies Prisma.SeriesSelect;

const SORT_FIELD_MAP: Record<SeriesSortField, keyof Prisma.SeriesOrderByWithRelationInput> = {
  NAME: 'name',
  CREATION_DATE: 'createdAt',
};

type SelectedSeries = Prisma.SeriesGetPayload<{ select: typeof SERIES_SELECT }>;

export type SeriesRow = Omit<SelectedSeries, '_count'> & { funkoCount: number };

function toRow({ _count, ...series }: SelectedSeries): SeriesRow {
  return { ...series, funkoCount: _count.funkoDetails + _count.bookDetails };
}

function buildListFilter({ section, name }: ListSeriesQuery): Prisma.SeriesWhereInput {
  return name ? { section, name: containsText(name) } : { section };
}

async function findById(id: number): Promise<SeriesRow | undefined> {
  const series = await prisma.series.findUnique({ where: { id }, select: SERIES_SELECT });

  return series ? toRow(series) : undefined;
}

export const seriesRepository = {
  findById,

  existsInSection: async (id: number, section: Section): Promise<boolean> =>
    (await prisma.series.count({ where: { id, section } })) > 0,

  list: async (query: ListSeriesQuery) => {
    const where = buildListFilter(query);
    const direction = toOrderDirection(query.direction);
    const sortField = SORT_FIELD_MAP[query.sorting_fields];

    const [rows, totalResultNumber] = await prisma.$transaction([
      prisma.series.findMany({
        where,
        select: SERIES_SELECT,
        orderBy: [{ [sortField]: direction }, { id: 'asc' }],
        ...toSkipTake(query),
      }),
      prisma.series.count({ where }),
    ]);

    return { data: rows.map(toRow), totalResultNumber };
  },

  create: async (data: CreateSeries): Promise<SeriesRow> =>
    toRow(await prisma.series.create({ data, select: SERIES_SELECT })),

  update: async (id: number, data: UpdateSeries): Promise<SeriesRow | undefined> => {
    const write = await prisma.series.updateMany({ where: { id }, data });

    return reloadIfUpdated(write, () => findById(id));
  },

  delete: async (id: number): Promise<{ id: number } | undefined> => {
    const write = await prisma.series.deleteMany({ where: { id } });

    return deletedIdOrUndefined(id, write);
  },
};
