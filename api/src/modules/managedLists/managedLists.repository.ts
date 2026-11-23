// One table per managed list, all of the same shape (section, name, timestamps), each with the details rows that use
// it. Prisma's delegates are typed per model, so each list spells out its few calls; the rest is shared.
import type { Prisma } from '../../generated/prisma/client.ts';
import { containsText } from '../../lib/likePatterns.ts';
import { toOrderDirection, toSkipTake } from '../../lib/pagination.ts';
import { deletedIdOrUndefined, prisma, reloadIfUpdated } from '../../lib/prisma.ts';
import type { Section } from '../../lib/sections.ts';
import type { ManagedList } from './managedLists.type.ts';
import type {
  CreateManagedValue,
  ListManagedValuesQuery,
  ManagedValueSortField,
  UpdateManagedValue,
} from './managedLists.schema.ts';

export type ManagedValueRow = {
  id: number;
  section: Section;
  name: string;
  entryCount: number;
  createdAt: Date;
  updatedAt: Date;
};

type ListPage = { data: ManagedValueRow[]; totalResultNumber: number };

type ManagedListTable = {
  findById: (id: number) => Promise<ManagedValueRow | undefined>;
  existsInSection: (id: number, section: Section) => Promise<boolean>;
  list: (query: ListManagedValuesQuery) => Promise<ListPage>;
  create: (data: CreateManagedValue) => Promise<ManagedValueRow>;
  update: (id: number, data: UpdateManagedValue) => Promise<ManagedValueRow | undefined>;
  delete: (id: number) => Promise<{ id: number } | undefined>;
};

// The columns every list has; each list adds its own usage count.
const VALUE_COLUMNS = { id: true, section: true, name: true, createdAt: true, updatedAt: true } as const;

const SORT_FIELD_MAP: Record<ManagedValueSortField, 'name' | 'createdAt'> = {
  NAME: 'name',
  CREATION_DATE: 'createdAt',
};

type ValueWhere = { section: Section; name?: ReturnType<typeof containsText> };

function listWhere({ section, name }: ListManagedValuesQuery): ValueWhere {
  return name ? { section, name: containsText(name) } : { section };
}

function listOrder({ sorting_fields, direction }: ListManagedValuesQuery) {
  return [{ [SORT_FIELD_MAP[sorting_fields]]: toOrderDirection(direction) }, { id: 'asc' as const }];
}

// --- Makers: a statue's maker -------------------------------------------------------------------------------------

const MAKER_SELECT = {
  ...VALUE_COLUMNS,
  _count: { select: { statueDetails: true } },
} as const satisfies Prisma.MakerSelect;

function toMakerRow({ _count, ...maker }: Prisma.MakerGetPayload<{ select: typeof MAKER_SELECT }>): ManagedValueRow {
  return { ...maker, entryCount: _count.statueDetails };
}

async function findMaker(id: number): Promise<ManagedValueRow | undefined> {
  const maker = await prisma.maker.findUnique({ where: { id }, select: MAKER_SELECT });

  return maker ? toMakerRow(maker) : undefined;
}

const makersTable: ManagedListTable = {
  findById: findMaker,

  existsInSection: async (id, section) => (await prisma.maker.count({ where: { id, section } })) > 0,

  list: async (query) => {
    const where = listWhere(query);
    const [rows, totalResultNumber] = await prisma.$transaction([
      prisma.maker.findMany({ where, select: MAKER_SELECT, orderBy: listOrder(query), ...toSkipTake(query) }),
      prisma.maker.count({ where }),
    ]);

    return { data: rows.map(toMakerRow), totalResultNumber };
  },

  create: async (data) => toMakerRow(await prisma.maker.create({ data, select: MAKER_SELECT })),

  update: async (id, data) =>
    reloadIfUpdated(await prisma.maker.updateMany({ where: { id }, data }), () => findMaker(id)),

  delete: async (id) => deletedIdOrUndefined(id, await prisma.maker.deleteMany({ where: { id } })),
};

// --- Scales: a statue's scale -------------------------------------------------------------------------------------

const SCALE_SELECT = {
  ...VALUE_COLUMNS,
  _count: { select: { statueDetails: true } },
} as const satisfies Prisma.ScaleSelect;

function toScaleRow({ _count, ...scale }: Prisma.ScaleGetPayload<{ select: typeof SCALE_SELECT }>): ManagedValueRow {
  return { ...scale, entryCount: _count.statueDetails };
}

async function findScale(id: number): Promise<ManagedValueRow | undefined> {
  const scale = await prisma.scale.findUnique({ where: { id }, select: SCALE_SELECT });

  return scale ? toScaleRow(scale) : undefined;
}

const scalesTable: ManagedListTable = {
  findById: findScale,

  existsInSection: async (id, section) => (await prisma.scale.count({ where: { id, section } })) > 0,

  list: async (query) => {
    const where = listWhere(query);
    const [rows, totalResultNumber] = await prisma.$transaction([
      prisma.scale.findMany({ where, select: SCALE_SELECT, orderBy: listOrder(query), ...toSkipTake(query) }),
      prisma.scale.count({ where }),
    ]);

    return { data: rows.map(toScaleRow), totalResultNumber };
  },

  create: async (data) => toScaleRow(await prisma.scale.create({ data, select: SCALE_SELECT })),

  update: async (id, data) =>
    reloadIfUpdated(await prisma.scale.updateMany({ where: { id }, data }), () => findScale(id)),

  delete: async (id) => deletedIdOrUndefined(id, await prisma.scale.deleteMany({ where: { id } })),
};

// --- Platforms: what a Media title (a game) runs on ---------------------------------------------------------------

const PLATFORM_SELECT = {
  ...VALUE_COLUMNS,
  _count: { select: { mediaDetails: true } },
} as const satisfies Prisma.PlatformSelect;

function toPlatformRow({
  _count,
  ...platform
}: Prisma.PlatformGetPayload<{ select: typeof PLATFORM_SELECT }>): ManagedValueRow {
  return { ...platform, entryCount: _count.mediaDetails };
}

async function findPlatform(id: number): Promise<ManagedValueRow | undefined> {
  const platform = await prisma.platform.findUnique({ where: { id }, select: PLATFORM_SELECT });

  return platform ? toPlatformRow(platform) : undefined;
}

const platformsTable: ManagedListTable = {
  findById: findPlatform,

  existsInSection: async (id, section) => (await prisma.platform.count({ where: { id, section } })) > 0,

  list: async (query) => {
    const where = listWhere(query);
    const [rows, totalResultNumber] = await prisma.$transaction([
      prisma.platform.findMany({ where, select: PLATFORM_SELECT, orderBy: listOrder(query), ...toSkipTake(query) }),
      prisma.platform.count({ where }),
    ]);

    return { data: rows.map(toPlatformRow), totalResultNumber };
  },

  create: async (data) => toPlatformRow(await prisma.platform.create({ data, select: PLATFORM_SELECT })),

  update: async (id, data) =>
    reloadIfUpdated(await prisma.platform.updateMany({ where: { id }, data }), () => findPlatform(id)),

  delete: async (id) => deletedIdOrUndefined(id, await prisma.platform.deleteMany({ where: { id } })),
};

// --- Authors: a book's author --------------------------------------------------------------------------------------

const AUTHOR_SELECT = {
  ...VALUE_COLUMNS,
  _count: { select: { bookDetails: true } },
} as const satisfies Prisma.AuthorSelect;

function toAuthorRow({
  _count,
  ...author
}: Prisma.AuthorGetPayload<{ select: typeof AUTHOR_SELECT }>): ManagedValueRow {
  return { ...author, entryCount: _count.bookDetails };
}

async function findAuthor(id: number): Promise<ManagedValueRow | undefined> {
  const author = await prisma.author.findUnique({ where: { id }, select: AUTHOR_SELECT });

  return author ? toAuthorRow(author) : undefined;
}

const authorsTable: ManagedListTable = {
  findById: findAuthor,

  existsInSection: async (id, section) => (await prisma.author.count({ where: { id, section } })) > 0,

  list: async (query) => {
    const where = listWhere(query);
    const [rows, totalResultNumber] = await prisma.$transaction([
      prisma.author.findMany({ where, select: AUTHOR_SELECT, orderBy: listOrder(query), ...toSkipTake(query) }),
      prisma.author.count({ where }),
    ]);

    return { data: rows.map(toAuthorRow), totalResultNumber };
  },

  create: async (data) => toAuthorRow(await prisma.author.create({ data, select: AUTHOR_SELECT })),

  update: async (id, data) =>
    reloadIfUpdated(await prisma.author.updateMany({ where: { id }, data }), () => findAuthor(id)),

  delete: async (id) => deletedIdOrUndefined(id, await prisma.author.deleteMany({ where: { id } })),
};

export const MANAGED_LIST_TABLES: Record<ManagedList, ManagedListTable> = {
  MAKERS: makersTable,
  SCALES: scalesTable,
  PLATFORMS: platformsTable,
  AUTHORS: authorsTable,
};
