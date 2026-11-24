import { BadRequestError, NotFoundError } from '../../lib/httpErrors.ts';
import { logger } from '../../lib/logger.ts';
import { GAMES_SECTION, SECTION_ENTRY_NOUNS, type Section } from '../../lib/sections.ts';
import { categoryExistsInSection } from '../categories/categories.service.ts';
import {
  addWithFirstCopies,
  deleteEntry,
  getEntryExtras,
  getEntryExtrasOf,
  getEntryImages,
} from '../entries/entries.service.ts';
import { NO_ENTRY_EXTRAS, type DeleteEntryQuery, type EntryExtras } from '../entries/entries.type.ts';
import { managedValueExistsInSection } from '../managedLists/managedLists.service.ts';
import { gamesRepository, type GameRow } from './games.repository.ts';
import type {
  CreateGame,
  GameDetailResponse,
  GameListResponse,
  GameResponse,
  ListGamesQuery,
  UpdateGame,
} from './games.schema.ts';

const ENTITY = SECTION_ENTRY_NOUNS[GAMES_SECTION];

const log = logger.child({ module: 'games' });

// A category (the game's genre) or platform a body points at that does not exist, or is in another section, is the
// caller's input error: 400.
type ReferenceCheck = { label: string; exists: (id: number, section: Section) => Promise<boolean> };

type ReferenceIds = Pick<UpdateGame, 'categoryId' | 'platformId'>;

const REFERENCE_CHECKS: Record<keyof ReferenceIds, ReferenceCheck> = {
  categoryId: { label: 'Category', exists: categoryExistsInSection },
  platformId: { label: 'Platform', exists: (id, section) => managedValueExistsInSection('PLATFORMS', id, section) },
};

function toResponse(row: GameRow, extras: EntryExtras): GameResponse {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    platform: row.platform,
    format: row.format,
    year: row.year,
    primaryImage: extras.primaryImage,
    collections: extras.collections,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function toSingleResponse(row: GameRow): Promise<GameResponse> {
  return toResponse(row, await getEntryExtrasOf(row.id));
}

// Every id the body sets (not null, not left out) must be one of the Games section's.
async function assertReferences(ids: ReferenceIds): Promise<void> {
  for (const [field, check] of Object.entries(REFERENCE_CHECKS) as [keyof ReferenceIds, ReferenceCheck][]) {
    const id = ids[field];
    const isSet = id !== undefined && id !== null;

    if (isSet && !(await check.exists(id, GAMES_SECTION))) {
      throw new BadRequestError(`${check.label} ${id} does not exist in the game's section (Games)`);
    }
  }
}

export async function getGames(query: ListGamesQuery): Promise<GameListResponse> {
  const { data, totalResultNumber } = await gamesRepository.list(query);
  const extras = await getEntryExtras(data.map((row) => row.id));

  return {
    data: data.map((row) => toResponse(row, extras.get(row.id) ?? NO_ENTRY_EXTRAS)),
    totalResultNumber,
    currentPage: query.page,
  };
}

export async function getGame(id: number): Promise<GameDetailResponse> {
  const row = await gamesRepository.findById(id);

  if (!row) throw new NotFoundError(ENTITY, id);

  const [response, images] = await Promise.all([toSingleResponse(row), getEntryImages(id)]);

  return { ...response, images };
}

export async function addGame(data: CreateGame): Promise<GameResponse> {
  await assertReferences(data);
  const row = await addWithFirstCopies(data, GAMES_SECTION, () => gamesRepository.create(data));

  log.info({ gameId: row.id }, 'game created');

  return toSingleResponse(row);
}

export async function updateGame(id: number, data: UpdateGame): Promise<GameResponse> {
  const current = await gamesRepository.findById(id);

  if (!current) throw new NotFoundError(ENTITY, id);

  await assertReferences(data);

  const row = await gamesRepository.update(id, data);

  if (!row) throw new NotFoundError(ENTITY, id);

  return toSingleResponse(row);
}

// A game in a collection stays unless `force` is set; the rules are every entry's (the entries service).
export async function deleteGame(id: number, query: DeleteEntryQuery): Promise<void> {
  await deleteEntry(id, GAMES_SECTION, query);
}
