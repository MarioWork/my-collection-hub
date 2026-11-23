import type { Prisma } from '../../generated/prisma/client.ts';
import { prisma } from '../../lib/prisma.ts';
import type { Section } from '../../lib/sections.ts';

type CollectionTotalsRow = {
  id: number;
  name: string;
  isDefault: boolean;
  itemCount: number;
  totalQuantity: number;
  totalSpentCents: number;
};

type CategoryTotalsRow = { id: number; name: string; entryCount: number };

// A section's home counts its collections and the entries in them, not the whole catalogue.
function inACollection(section: Section): Prisma.EntryWhereInput {
  return { section, collectionItems: { some: {} } };
}

// A category with how many of the section's entries in a collection it holds.
function categoryTotalsSelect(section: Section) {
  return {
    id: true,
    name: true,
    _count: { select: { entries: { where: inACollection(section) } } },
  } as const satisfies Prisma.CategorySelect;
}

export const statsRepository = {
  counts: async (section: Section) => {
    const inSectionCollection = inACollection(section);
    const [entryCount, categoryCount, tagCount, imageTotals] = await prisma.$transaction([
      prisma.entry.count({ where: inSectionCollection }),
      prisma.category.count({ where: { section, entries: { some: inSectionCollection } } }),
      prisma.tag.count({ where: { section } }),
      prisma.entryImage.aggregate({
        where: { entry: inSectionCollection },
        _count: { _all: true },
        _sum: { sizeBytes: true },
      }),
    ]);

    return {
      entryCount,
      categoryCount,
      tagCount,
      imageCount: imageTotals._count._all,
      imageBytes: imageTotals._sum.sizeBytes ?? 0,
    };
  },

  // Raw: Prisma's aggregates cannot sum price × quantity. Postgres returns count/sum as bigint, hence `::int`.
  perCollection: (section: Section) =>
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
      where c.section = ${section}::section
      group by c.id
      order by c.name`,

  // Only the section's categories with an entry in a collection, each with how many it holds.
  perCategory: async (section: Section): Promise<CategoryTotalsRow[]> => {
    const categories = await prisma.category.findMany({
      where: { section, entries: { some: inACollection(section) } },
      select: categoryTotalsSelect(section),
      orderBy: { name: 'asc' },
    });

    return categories.map(({ _count, ...category }) => ({ ...category, entryCount: _count.entries }));
  },
};
