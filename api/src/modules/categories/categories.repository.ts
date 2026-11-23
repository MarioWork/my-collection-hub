import { containsText } from '../../lib/likePatterns.ts';
import type { Prisma } from '../../generated/prisma/client.ts';
import { toOrderDirection, toSkipTake } from '../../lib/pagination.ts';
import { deletedIdOrUndefined, prisma, reloadIfUpdated } from '../../lib/prisma.ts';
import type { Section } from '../../lib/sections.ts';
import type { CreateCategory, CategorySortField, ListCategoriesQuery, UpdateCategory } from './categories.schema.ts';

// The count of entries using it comes along, so a category nobody uses still lists with 0.
const CATEGORY_SELECT = {
  id: true,
  section: true,
  name: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { entries: true } },
} as const satisfies Prisma.CategorySelect;

const SORT_FIELD_MAP: Record<CategorySortField, keyof Prisma.CategoryOrderByWithRelationInput> = {
  NAME: 'name',
  CREATION_DATE: 'createdAt',
};

type SelectedCategory = Prisma.CategoryGetPayload<{ select: typeof CATEGORY_SELECT }>;

export type CategoryRow = Omit<SelectedCategory, '_count'> & { entryCount: number };

function toRow({ _count, ...category }: SelectedCategory): CategoryRow {
  return { ...category, entryCount: _count.entries };
}

function buildListFilter({ section, name }: ListCategoriesQuery): Prisma.CategoryWhereInput {
  return name ? { section, name: containsText(name) } : { section };
}

async function findById(id: number): Promise<CategoryRow | undefined> {
  const category = await prisma.category.findUnique({ where: { id }, select: CATEGORY_SELECT });

  return category ? toRow(category) : undefined;
}

export const categoriesRepository = {
  findById,

  existsInSection: async (id: number, section: Section): Promise<boolean> =>
    (await prisma.category.count({ where: { id, section } })) > 0,

  list: async (query: ListCategoriesQuery) => {
    const where = buildListFilter(query);
    const direction = toOrderDirection(query.direction);
    const sortField = SORT_FIELD_MAP[query.sorting_fields];

    const [rows, totalResultNumber] = await prisma.$transaction([
      prisma.category.findMany({
        where,
        select: CATEGORY_SELECT,
        orderBy: [{ [sortField]: direction }, { id: 'asc' }],
        ...toSkipTake(query),
      }),
      prisma.category.count({ where }),
    ]);

    return { data: rows.map(toRow), totalResultNumber };
  },

  create: async (data: CreateCategory): Promise<CategoryRow> =>
    toRow(await prisma.category.create({ data, select: CATEGORY_SELECT })),

  update: async (id: number, data: UpdateCategory): Promise<CategoryRow | undefined> => {
    const write = await prisma.category.updateMany({ where: { id }, data });

    return reloadIfUpdated(write, () => findById(id));
  },

  delete: async (id: number): Promise<{ id: number } | undefined> => {
    const write = await prisma.category.deleteMany({ where: { id } });

    return deletedIdOrUndefined(id, write);
  },
};
