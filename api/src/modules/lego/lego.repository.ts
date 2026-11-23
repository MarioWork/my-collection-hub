// A Lego set is an entry of the Lego section (`entries`) with its `lego_details` row; inside this module its entry id
// is called the set id.
import type { Prisma } from '../../generated/prisma/client.ts';
import { entryListOrderBy, entryListWhere, type SectionWordConditions } from '../../lib/entryFilters.ts';
import { containsText } from '../../lib/likePatterns.ts';
import { toOrderDirection, toSkipTake, type SortDirection } from '../../lib/pagination.ts';
import { prisma, reloadIfUpdated } from '../../lib/prisma.ts';
import { LEGO_SECTION } from '../../lib/sections.ts';
import { LEGO_ENTRY_WHERE } from './lego.type.ts';
import type { CreateLegoSet, ListLegoSetsQuery, LegoSortField, UpdateLegoSet } from './lego.schema.ts';

const NAMED_SELECT = { select: { id: true, name: true } } as const;

const LEGO_SET_SELECT = {
  id: true,
  name: true,
  category: NAMED_SELECT,
  legoDetails: { select: { setNumber: true, pieceCount: true, year: true } },
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.EntrySelect;

type SelectedLegoSet = Prisma.EntryGetPayload<{ select: typeof LEGO_SET_SELECT }>;

type NamedRow = { id: number; name: string };

export type LegoSetRow = {
  id: number;
  name: string;
  category: NamedRow | null;
  setNumber: string | null;
  pieceCount: number | null;
  year: number | null;
  createdAt: Date;
  updatedAt: Date;
};

// The details columns, apart from the shared entry ones.
type DetailFields = Pick<UpdateLegoSet, 'setNumber' | 'pieceCount' | 'year'>;

// The detail columns a list can sort by. Text order for the set number ("10294" before "6080"): Prisma cannot sort
// it by its numeric part without raw SQL, and the box numbers mostly share a length.
type DetailSortField = Extract<LegoSortField, 'SET_NUMBER' | 'YEAR'>;

const DETAIL_SORT_COLUMNS: Record<DetailSortField, keyof Prisma.LegoDetailsOrderByWithRelationInput> = {
  SET_NUMBER: 'setNumber',
  YEAR: 'year',
};

const NAME_ORDER = { name: 'asc' } as const;
const ID_ORDER = { id: 'asc' } as const;

function toRow({ legoDetails, ...entry }: SelectedLegoSet): LegoSetRow {
  return {
    ...entry,
    setNumber: legoDetails?.setNumber ?? null,
    pieceCount: legoDetails?.pieceCount ?? null,
    year: legoDetails?.year ?? null,
  };
}

// What one search word may hit besides the shared fields: the set number.
const legoWordConditions: SectionWordConditions = (word) => [
  { legoDetails: { is: { setNumber: containsText(word) } } },
];

function isDetailSortField(field: LegoSortField): field is DetailSortField {
  return field in DETAIL_SORT_COLUMNS;
}

// Sets without the value go last either way; ties fall back to the name, then the id, so pages never shuffle.
function listOrderBy(field: LegoSortField, direction: SortDirection): Prisma.EntryOrderByWithRelationInput[] {
  if (!isDetailSortField(field)) return entryListOrderBy(field, direction);

  const column = DETAIL_SORT_COLUMNS[field];
  const detailOrder = { [column]: { sort: toOrderDirection(direction), nulls: 'last' } };

  return [{ legoDetails: detailOrder }, NAME_ORDER, ID_ORDER];
}

function buildListWhere(query: ListLegoSetsQuery): Prisma.EntryWhereInput {
  const shared = entryListWhere({ ...query, section: LEGO_SECTION }, legoWordConditions);

  return { AND: [shared, LEGO_ENTRY_WHERE] };
}

async function findById(id: number): Promise<LegoSetRow | undefined> {
  const legoSet = await prisma.entry.findFirst({ where: { id, ...LEGO_ENTRY_WHERE }, select: LEGO_SET_SELECT });

  return legoSet ? toRow(legoSet) : undefined;
}

// The set that already holds this set number, if any (the duplicate check before a write).
async function findIdBySetNumber(setNumber: string): Promise<number | undefined> {
  const details = await prisma.legoDetails.findFirst({ where: { setNumber }, select: { entryId: true } });

  return details?.entryId;
}

export const legoRepository = {
  findById,
  findIdBySetNumber,

  list: async (query: ListLegoSetsQuery): Promise<{ data: LegoSetRow[]; totalResultNumber: number }> => {
    const where = buildListWhere(query);
    const [rows, totalResultNumber] = await prisma.$transaction([
      prisma.entry.findMany({
        where,
        select: LEGO_SET_SELECT,
        orderBy: listOrderBy(query.sorting_fields, query.direction),
        ...toSkipTake(query),
      }),
      prisma.entry.count({ where }),
    ]);

    return { data: rows.map(toRow), totalResultNumber };
  },

  // The entry and its details in one write.
  create: async ({ name, categoryId, setNumber, pieceCount, year }: CreateLegoSet): Promise<LegoSetRow> => {
    const created = await prisma.entry.create({
      data: { section: LEGO_SECTION, name, categoryId, legoDetails: { create: { setNumber, pieceCount, year } } },
      select: LEGO_SET_SELECT,
    });

    return toRow(created);
  },

  // Both rows in one transaction. The entry's `updatedAt` moves even when only details change: it is the set's.
  update: async (id: number, { name, categoryId, ...details }: UpdateLegoSet): Promise<LegoSetRow | undefined> => {
    const detailFields: DetailFields = details;

    const write = await prisma.$transaction(async (tx) => {
      const entryWrite = await tx.entry.updateMany({
        where: { id, ...LEGO_ENTRY_WHERE },
        data: { name, categoryId, updatedAt: new Date() },
      });

      if (entryWrite.count > 0) await tx.legoDetails.updateMany({ where: { entryId: id }, data: detailFields });

      return entryWrite;
    });

    return reloadIfUpdated(write, () => findById(id));
  },
};
