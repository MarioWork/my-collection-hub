// A statue is an entry of the Statues section (`entries`) with its `statue_details` row; inside this module its entry
// id is called the statue id.
import type { Prisma } from '../../generated/prisma/client.ts';
import {
  entryListOrderBy,
  entryListWhere,
  NAMED_SELECT,
  type NamedRow,
  type SectionWordConditions,
} from '../../lib/entryFilters.ts';
import { firstCopiesCreate } from '../../lib/entryCopies.ts';
import { containsText } from '../../lib/likePatterns.ts';
import { toSkipTake } from '../../lib/pagination.ts';
import { prisma, reloadIfUpdated } from '../../lib/prisma.ts';
import { STATUES_SECTION } from '../../lib/sections.ts';
import type { CreateStatue, ListStatuesQuery, UpdateStatue } from './statues.schema.ts';
import { STATUES_ENTRY_WHERE } from './statues.type.ts';

const STATUE_SELECT = {
  id: true,
  name: true,
  category: NAMED_SELECT,
  statueDetails: { select: { maker: NAMED_SELECT, scale: NAMED_SELECT } },
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.EntrySelect;

type SelectedStatue = Prisma.EntryGetPayload<{ select: typeof STATUE_SELECT }>;

export type StatueRow = {
  id: number;
  name: string;
  category: NamedRow | null;
  maker: NamedRow | null;
  scale: NamedRow | null;
  createdAt: Date;
  updatedAt: Date;
};

// The details columns, apart from the shared entry ones.
type DetailFields = Pick<UpdateStatue, 'makerId' | 'scaleId'>;

function toRow({ statueDetails, ...entry }: SelectedStatue): StatueRow {
  return { ...entry, maker: statueDetails?.maker ?? null, scale: statueDetails?.scale ?? null };
}

// What one search word may hit besides the shared fields: the maker's or the scale's name.
const statueWordConditions: SectionWordConditions = (word) => [
  { statueDetails: { is: { maker: { is: { name: containsText(word) } } } } },
  { statueDetails: { is: { scale: { is: { name: containsText(word) } } } } },
];

function detailFilters({ makerId, scaleId }: ListStatuesQuery): Prisma.EntryWhereInput[] {
  const filters: Prisma.EntryWhereInput[] = [];

  if (makerId) filters.push({ statueDetails: { is: { makerId: { in: makerId } } } });
  if (scaleId) filters.push({ statueDetails: { is: { scaleId: { in: scaleId } } } });

  return filters;
}

function buildListWhere(query: ListStatuesQuery): Prisma.EntryWhereInput {
  const shared = entryListWhere({ ...query, section: STATUES_SECTION }, statueWordConditions);

  return { AND: [shared, STATUES_ENTRY_WHERE, ...detailFilters(query)] };
}

async function findById(id: number): Promise<StatueRow | undefined> {
  const statue = await prisma.entry.findFirst({ where: { id, ...STATUES_ENTRY_WHERE }, select: STATUE_SELECT });

  return statue ? toRow(statue) : undefined;
}

export const statuesRepository = {
  findById,

  list: async (query: ListStatuesQuery): Promise<{ data: StatueRow[]; totalResultNumber: number }> => {
    const where = buildListWhere(query);
    const [rows, totalResultNumber] = await prisma.$transaction([
      prisma.entry.findMany({
        where,
        select: STATUE_SELECT,
        orderBy: entryListOrderBy(query.sorting_fields, query.direction),
        ...toSkipTake(query),
      }),
      prisma.entry.count({ where }),
    ]);

    return { data: rows.map(toRow), totalResultNumber };
  },

  // The entry and its details in one write.
  create: async ({ name, categoryId, collectionIds, copies, ...details }: CreateStatue): Promise<StatueRow> => {
    const detailFields: DetailFields = details;

    const created = await prisma.entry.create({
      data: {
        section: STATUES_SECTION,
        name,
        categoryId,
        statueDetails: { create: detailFields },
        collectionItems: firstCopiesCreate(collectionIds, copies),
      },
      select: STATUE_SELECT,
    });

    return toRow(created);
  },

  // Both rows in one transaction. The entry's `updatedAt` moves even when only details change: it is the statue's.
  update: async (id: number, { name, categoryId, ...details }: UpdateStatue): Promise<StatueRow | undefined> => {
    const detailFields: DetailFields = details;

    const write = await prisma.$transaction(async (tx) => {
      const entryWrite = await tx.entry.updateMany({
        where: { id, ...STATUES_ENTRY_WHERE },
        data: { name, categoryId, updatedAt: new Date() },
      });

      if (entryWrite.count > 0) await tx.statueDetails.updateMany({ where: { entryId: id }, data: detailFields });

      return entryWrite;
    });

    return reloadIfUpdated(write, () => findById(id));
  },
};
