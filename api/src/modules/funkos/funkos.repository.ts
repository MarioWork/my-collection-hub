// What the funkos jobs share: a funko's row and the collections it is in.
import type { Prisma } from '../../generated/prisma/client.ts';
import { prisma } from '../../lib/prisma.ts';
import type { FunkoRow } from './funkos.type.ts';

export const FUNKO_SELECT = {
  id: true,
  name: true,
  number: true,
  type: true,
  isChase: true,
  exclusive: true,
  barcode: true,
  categoryId: true,
  category: { select: { name: true } },
  seriesId: true,
  series: { select: { name: true } },
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.FunkoSelect;

const FUNKO_COLLECTION_SELECT = {
  funkoId: true,
  collection: { select: { id: true, name: true } },
} as const satisfies Prisma.CollectionItemSelect;

export type CollectionSummaryRow = { funkoId: number; id: number; name: string };

export function toRow({
  category,
  series,
  ...funko
}: Prisma.FunkoGetPayload<{ select: typeof FUNKO_SELECT }>): FunkoRow {
  return { ...funko, categoryName: category.name, seriesName: series.name };
}

export async function findRow(where: Prisma.FunkoWhereInput): Promise<FunkoRow | undefined> {
  const funko = await prisma.funko.findFirst({ where, select: FUNKO_SELECT, orderBy: { id: 'asc' } });

  return funko ? toRow(funko) : undefined;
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
      where: { funkoId: { in: funkoIds } },
      select: FUNKO_COLLECTION_SELECT,
      orderBy: { collection: { name: 'asc' } },
    });

    return groupByFunkoId(items.map(({ funkoId, collection }) => ({ funkoId, ...collection })));
  },
};
