import type { Prisma } from '../../generated/prisma/client.ts';
import { prisma } from '../../lib/prisma.ts';
import { FUNKO_SECTION } from '../funkos/funkos.type.ts';

type CollectionTotalsRow = {
  id: number;
  name: string;
  isDefault: boolean;
  itemCount: number;
  totalQuantity: number;
  totalSpentCents: number;
};

type CategoryTotalsRow = { id: number; name: string; funkoCount: number };

// The home page counts the collections and the funkos (Funko entries) in them, not the whole catalogue.
const IN_A_COLLECTION: Prisma.EntryWhereInput = {
  section: FUNKO_SECTION,
  funkoDetails: { isNot: null },
  collectionItems: { some: {} },
};

// A category with how many funkos in a collection it holds.
const CATEGORY_TOTALS_SELECT = {
  id: true,
  name: true,
  _count: { select: { entries: { where: IN_A_COLLECTION } } },
} as const satisfies Prisma.CategorySelect;

export const statsRepository = {
  counts: async () => {
    const [funkoCount, categoryCount, tagCount, imageTotals] = await prisma.$transaction([
      prisma.entry.count({ where: IN_A_COLLECTION }),
      prisma.category.count({ where: { entries: { some: IN_A_COLLECTION } } }),
      prisma.tag.count(),
      prisma.entryImage.aggregate({
        where: { entry: IN_A_COLLECTION },
        _count: { _all: true },
        _sum: { sizeBytes: true },
      }),
    ]);

    return {
      funkoCount,
      categoryCount,
      tagCount,
      imageCount: imageTotals._count._all,
      imageBytes: imageTotals._sum.sizeBytes ?? 0,
    };
  },

  // Raw: Prisma's aggregates cannot sum price × quantity. Postgres returns count/sum as bigint, hence `::int`.
  perCollection: () =>
    prisma.$queryRaw<CollectionTotalsRow[]>`
      select
        c.id,
        c.name,
        c.is_default as "isDefault",
        count(i.id)::int as "itemCount",
        coalesce(sum(i.quantity), 0)::int as "totalQuantity",
        coalesce(sum(coalesce(i.purchase_price_cents, 0) * i.quantity), 0)::int as "totalSpentCents"
      from collections c
      left join collection_items i on i.collection_id = c.id
      group by c.id
      order by c.name`,

  // Only the categories with a funko in a collection, each with how many it holds.
  perCategory: async (): Promise<CategoryTotalsRow[]> => {
    const categories = await prisma.category.findMany({
      where: { entries: { some: IN_A_COLLECTION } },
      select: CATEGORY_TOTALS_SELECT,
      orderBy: { name: 'asc' },
    });

    return categories.map(({ _count, ...category }) => ({ ...category, funkoCount: _count.entries }));
  },
};
