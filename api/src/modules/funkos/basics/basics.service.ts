import { BadRequestError, ConflictError, NotFoundError } from '../../../lib/httpErrors.ts';
import { sizeUrl } from '../../../lib/imageStorage.ts';
import { logger } from '../../../lib/logger.ts';
import { FUNKO_SECTION, type Section } from '../../../lib/sections.ts';
import { categoryExistsInSection } from '../../categories/categories.service.ts';
import { seriesExistsInSection } from '../../series/series.service.ts';
import { funkosRepository, type CollectionSummaryRow } from '../funkos.repository.ts';
import type { FunkoIdentity, FunkoRow, FunkoSummary } from '../funkos.type.ts';
import { assertNewEntryCollections, getEntryImages } from '../../entries/entries.service.ts';
import type { PrimaryImageSummary } from '../../entries/entries.type.ts';
import { basicsRepository, type ListedFunkoRow, type PrimaryImageRow } from './basics.repository.ts';
import type {
  CreateFunko,
  FunkoDetailResponse,
  FunkoListResponse,
  FunkoResponse,
  ListFunkosQuery,
  UpdateFunko,
} from './basics.schema.ts';

const ENTITY = 'Funko';

const log = logger.child({ module: 'funkos' });

type FunkoExtras = {
  primaryImage: PrimaryImageRow | undefined;
  collections: CollectionSummaryRow[];
};

const EMPTY_EXTRAS: FunkoExtras = { primaryImage: undefined, collections: [] };

// A category or series a body points at that does not exist, or is in another section than Funko, is the caller's
// input error: 400.
type ReferenceCheck = { label: string; exists: (id: number, section: Section) => Promise<boolean> };

const CATEGORY_CHECK: ReferenceCheck = { label: 'Category', exists: categoryExistsInSection };
const SERIES_CHECK: ReferenceCheck = { label: 'Series', exists: seriesExistsInSection };

function toPrimaryImage(row: PrimaryImageRow | undefined): PrimaryImageSummary | null {
  if (!row) return null;

  return {
    smallUrl: sizeUrl(row.funkoId, row.fileKey, 'small'),
    mediumUrl: sizeUrl(row.funkoId, row.fileKey, 'medium'),
    placeholder: row.placeholder,
    width: row.width,
    height: row.height,
  };
}

async function assertExists(check: ReferenceCheck, id: number): Promise<void> {
  const exists = await check.exists(id, FUNKO_SECTION);

  if (!exists) throw new BadRequestError(`${check.label} ${id} does not exist in the funko's section (Funko)`);
}

function toSummary(row: FunkoRow, primaryImage: PrimaryImageRow | undefined): FunkoSummary {
  return {
    id: row.id,
    name: row.name,
    number: row.number,
    type: row.type,
    isChase: row.isChase,
    exclusive: row.exclusive,
    category: { id: row.categoryId, name: row.categoryName },
    series: { id: row.seriesId, name: row.seriesName },
    primaryImage: toPrimaryImage(primaryImage),
  };
}

// `matchedOn` is only there for a list with a search (see ListedFunkoRow).
function toResponse(row: FunkoRow | ListedFunkoRow, extras: FunkoExtras): FunkoResponse {
  const matchedOn = 'matchedOn' in row ? (row.matchedOn ?? undefined) : undefined;

  return {
    ...toSummary(row, extras.primaryImage),
    collections: extras.collections.map(({ id, name }) => ({ id, name })),
    matchedOn,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

// Two page-wide queries instead of two per row.
async function loadExtras(rows: FunkoRow[]): Promise<Map<number, FunkoExtras>> {
  const ids = rows.map((row) => row.id);
  const [primaryImages, collectionsByFunko] = await Promise.all([
    basicsRepository.primaryImagesByFunkoIds(ids),
    funkosRepository.collectionsByFunkoIds(ids),
  ]);

  return new Map(
    ids.map((id) => [
      id,
      {
        primaryImage: primaryImages.get(id),
        collections: collectionsByFunko.get(id) ?? [],
      },
    ]),
  );
}

async function toResponses(rows: (FunkoRow | ListedFunkoRow)[]): Promise<FunkoResponse[]> {
  const extras = await loadExtras(rows);

  return rows.map((row) => toResponse(row, extras.get(row.id) ?? EMPTY_EXTRAS));
}

async function toSingleResponse(row: FunkoRow): Promise<FunkoResponse> {
  const [response] = await toResponses([row]);

  if (!response) throw new NotFoundError(ENTITY, row.id);

  return response;
}

// The duplicate guard: the same (category, number, name, chase, exclusive) answers 409 with the existing id.
// `selfId` leaves out the funko being changed.
async function assertUniqueFunko(identity: FunkoIdentity, selfId?: number): Promise<void> {
  const sameIdentity = await basicsRepository.findIdByIdentity(identity);
  const isOtherIdentity = sameIdentity !== undefined && sameIdentity.id !== selfId;

  if (isOtherIdentity) throw new ConflictError('This funko already exists', sameIdentity.id);
}

export async function getFunkos(query: ListFunkosQuery): Promise<FunkoListResponse> {
  const { data, totalResultNumber } = await basicsRepository.list(query);
  const responses = await toResponses(data);

  return { data: responses, totalResultNumber, currentPage: query.page };
}

export async function getFunko(id: number): Promise<FunkoDetailResponse> {
  const row = await funkosRepository.findById(id);

  if (!row) throw new NotFoundError(ENTITY, id);

  const [response, images] = await Promise.all([toSingleResponse(row), getEntryImages(id)]);

  return { ...response, images };
}

export async function addFunko(data: CreateFunko): Promise<FunkoResponse> {
  const identity: FunkoIdentity = {
    categoryId: data.categoryId,
    number: data.number,
    name: data.name,
    isChase: data.isChase ?? false,
    exclusive: data.exclusive ?? '',
  };

  await assertExists(CATEGORY_CHECK, data.categoryId);
  await assertExists(SERIES_CHECK, data.seriesId);
  await assertUniqueFunko(identity);
  await assertNewEntryCollections(data.collectionIds, FUNKO_SECTION);

  const row = await basicsRepository.create(data);

  log.info({ funkoId: row.id }, 'funko created');

  return toSingleResponse(row);
}

export async function updateFunko(id: number, data: UpdateFunko): Promise<FunkoResponse> {
  const current = await funkosRepository.findById(id);

  if (!current) throw new NotFoundError(ENTITY, id);

  const identity: FunkoIdentity = {
    categoryId: data.categoryId ?? current.categoryId,
    number: data.number ?? current.number,
    name: data.name ?? current.name,
    isChase: data.isChase ?? current.isChase,
    exclusive: data.exclusive ?? current.exclusive,
  };

  if (data.categoryId !== undefined) await assertExists(CATEGORY_CHECK, data.categoryId);
  if (data.seriesId !== undefined) await assertExists(SERIES_CHECK, data.seriesId);
  await assertUniqueFunko(identity, id);

  const row = await basicsRepository.update(id, data);

  if (!row) throw new NotFoundError(ENTITY, id);

  return toSingleResponse(row);
}

// For other modules (collection items): summaries keyed by id, with the primary image resolved.
export async function getFunkoSummaries(ids: number[]): Promise<Map<number, FunkoSummary>> {
  const uniqueIds = [...new Set(ids)];
  const [rows, primaryImages] = await Promise.all([
    basicsRepository.findManyByIds(uniqueIds),
    basicsRepository.primaryImagesByFunkoIds(uniqueIds),
  ]);

  return new Map(rows.map((row) => [row.id, toSummary(row, primaryImages.get(row.id))]));
}

// For other modules (collection items): one funko's summary, or NotFoundError.
export async function getFunkoSummary(id: number): Promise<FunkoSummary> {
  const row = await funkosRepository.findById(id);

  if (!row) throw new NotFoundError(ENTITY, id);

  const primaryImages = await basicsRepository.primaryImagesByFunkoIds([id]);

  return toSummary(row, primaryImages.get(id));
}
