// A game is an entry of the Games section (`entries`) with its `game_details` row; inside this module its entry id is
// called the game id.
import type { Prisma } from '../../generated/prisma/client.ts';
import {
  entryListParts,
  entryListWhere,
  NAMED_SELECT,
  readEntryListPage,
  type EntryListPart,
  type NamedRow,
  type SectionWordConditions,
} from '../../lib/entryFilters.ts';
import { firstCopiesCreate } from '../../lib/entryCopies.ts';
import { containsText } from '../../lib/likePatterns.ts';
import { prisma, reloadIfUpdated } from '../../lib/prisma.ts';
import { GAMES_SECTION } from '../../lib/sections.ts';
import { GAMES_ENTRY_WHERE, type GameFormat } from './games.type.ts';
import type { CreateGame, GameSortField, ListGamesQuery, UpdateGame } from './games.schema.ts';

const GAME_SELECT = {
  id: true,
  name: true,
  category: NAMED_SELECT,
  gameDetails: { select: { format: true, year: true, platform: NAMED_SELECT } },
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.EntrySelect;

type SelectedGame = Prisma.EntryGetPayload<{ select: typeof GAME_SELECT }>;

export type GameRow = {
  id: number;
  name: string;
  category: NamedRow | null;
  platform: NamedRow | null;
  format: GameFormat | null;
  year: number | null;
  createdAt: Date;
  updatedAt: Date;
};

// The details columns, apart from the shared entry ones.
type DetailFields = Pick<UpdateGame, 'platformId' | 'format' | 'year'>;

// The detail columns a list can sort by.
type DetailSortField = Extract<GameSortField, 'YEAR'>;

const DETAIL_SORT_COLUMNS: Record<DetailSortField, keyof Prisma.GameDetailsOrderByWithRelationInput> = {
  YEAR: 'year',
};

function toRow({ gameDetails, ...entry }: SelectedGame): GameRow {
  return {
    ...entry,
    platform: gameDetails?.platform ?? null,
    format: gameDetails?.format ?? null,
    year: gameDetails?.year ?? null,
  };
}

// What one search word may hit besides the shared fields: the platform's name.
const gameWordConditions: SectionWordConditions = (word) => [
  { gameDetails: { is: { platform: { is: { name: containsText(word) } } } } },
];

function detailFilters({ platformId, format }: ListGamesQuery): Prisma.EntryWhereInput[] {
  const filters: Prisma.EntryWhereInput[] = [];

  if (platformId) filters.push({ gameDetails: { is: { platformId: { in: platformId } } } });
  if (format) filters.push({ gameDetails: { is: { format: { in: format } } } });

  return filters;
}

function buildListWhere(query: ListGamesQuery): Prisma.EntryWhereInput {
  const shared = entryListWhere({ ...query, section: GAMES_SECTION }, gameWordConditions);

  return { AND: [shared, GAMES_ENTRY_WHERE, ...detailFilters(query)] };
}

// Games with no year go last either way (lib/entryFilters.ts).
function buildListParts(query: ListGamesQuery): EntryListPart[] {
  return entryListParts(query, (field: DetailSortField, order) => ({
    gameDetails: { [DETAIL_SORT_COLUMNS[field]]: order },
  }));
}

async function findById(id: number): Promise<GameRow | undefined> {
  const game = await prisma.entry.findFirst({ where: { id, ...GAMES_ENTRY_WHERE }, select: GAME_SELECT });

  return game ? toRow(game) : undefined;
}

export const gamesRepository = {
  findById,

  list: async (query: ListGamesQuery): Promise<{ data: GameRow[]; totalResultNumber: number }> => {
    const { data, totalResultNumber } = await readEntryListPage(
      buildListWhere(query),
      buildListParts(query),
      query,
      (db, read) => db.entry.findMany({ ...read, select: GAME_SELECT }),
    );

    return { data: data.map(toRow), totalResultNumber };
  },

  // The entry and its details in one write.
  create: async ({ name, categoryId, collectionIds, copies, ...details }: CreateGame): Promise<GameRow> => {
    const detailFields: DetailFields = details;

    const created = await prisma.entry.create({
      data: {
        section: GAMES_SECTION,
        name,
        categoryId,
        gameDetails: { create: detailFields },
        collectionItems: firstCopiesCreate(collectionIds, copies),
      },
      select: GAME_SELECT,
    });

    return toRow(created);
  },

  // Both rows in one transaction. The entry's `updatedAt` moves even when only details change: it is the game's.
  update: async (id: number, { name, categoryId, ...details }: UpdateGame): Promise<GameRow | undefined> => {
    const detailFields: DetailFields = details;

    const write = await prisma.$transaction(async (tx) => {
      const entryWrite = await tx.entry.updateMany({
        where: { id, ...GAMES_ENTRY_WHERE },
        data: { name, categoryId, updatedAt: new Date() },
      });

      if (entryWrite.count > 0) await tx.gameDetails.updateMany({ where: { entryId: id }, data: detailFields });

      return entryWrite;
    });

    return reloadIfUpdated(write, () => findById(id));
  },
};
