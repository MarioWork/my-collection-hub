// What the funkos jobs share: a funko's row and the collections it is in. A funko is an entry of the Funko section
// (`entries`) with its `funko_details` row; inside this module its entry id is called the funko id.
import type { Prisma } from '../../generated/prisma/client.ts';
import { prisma } from '../../lib/prisma.ts';
import type { FunkoRow } from './funkos.type.ts';

export const FUNKO_SECTION = 'FUNKO' as const satisfies Prisma.EntryWhereInput['section'];

// Only the Funko section's entries, and only those with their details row (always, for a funko).
export const FUNKO_ENTRY_WHERE = {
  section: FUNKO_SECTION,
  funkoDetails: { isNot: null },
} as const satisfies Prisma.EntryWhereInput;

export const FUNKO_SELECT = {
  id: true,
  name: true,
  categoryId: true,
  category: { select: { name: true } },
  funkoDetails: {
    select: {
      number: true,
      type: true,
      isChase: true,
      exclusive: true,
      barcode: true,
      seriesId: true,
      series: { select: { name: true } },
    },
  },
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.EntrySelect;

const FUNKO_COLLECTION_SELECT = {
  entryId: true,
  collection: { select: { id: true, name: true } },
} as const satisfies Prisma.CollectionItemSelect;

export type CollectionSummaryRow = { funkoId: number; id: number; name: string };

type SelectedFunko = Prisma.EntryGetPayload<{ select: typeof FUNKO_SELECT }>;

// Undefined for an entry with no funko details, which FUNKO_ENTRY_WHERE already leaves out.
export function toRow({ category, funkoDetails, ...entry }: SelectedFunko): FunkoRow | undefined {
  if (!funkoDetails) return undefined;

  const { series, ...details } = funkoDetails;

  return { ...entry, ...details, categoryName: category.name, seriesName: series.name };
}

export function toRows(entries: SelectedFunko[]): FunkoRow[] {
  return entries.flatMap((entry) => toRow(entry) ?? []);
}

export async function findRow(where: Prisma.EntryWhereInput): Promise<FunkoRow | undefined> {
  const entry = await prisma.entry.findFirst({
    where: { ...where, ...FUNKO_ENTRY_WHERE },
    select: FUNKO_SELECT,
    orderBy: { id: 'asc' },
  });

  return entry ? toRow(entry) : undefined;
}

export function groupByFunkoId<Row extends { funkoId: number }>(rows: Row[]): Map<number, Row[]> {
  const grouped = new Map<number, Row[]>();

  for (const row of rows) {
    const bucket = grouped.get(row.funkoId) ?? [];

    bucket.push(row);
    grouped.set(row.funkoId, bucket);
  }

  return grouped;
}

export const funkosRepository = {
  findById: (id: number): Promise<FunkoRow | undefined> => findRow({ id }),

  // Which collections each funko is in.
  collectionsByFunkoIds: async (funkoIds: number[]): Promise<Map<number, CollectionSummaryRow[]>> => {
    if (funkoIds.length === 0) return new Map();

    const items = await prisma.collectionItem.findMany({
      where: { entryId: { in: funkoIds } },
      select: FUNKO_COLLECTION_SELECT,
      orderBy: { collection: { name: 'asc' } },
    });

    return groupByFunkoId(items.map(({ entryId, collection }) => ({ funkoId: entryId, ...collection })));
  },
};
