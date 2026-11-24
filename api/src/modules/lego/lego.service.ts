import { isUniqueViolation } from '../../lib/databaseErrors.ts';
import { BadRequestError, ConflictError, NotFoundError } from '../../lib/httpErrors.ts';
import { logger } from '../../lib/logger.ts';
import { LEGO_SECTION, SECTION_ENTRY_NOUNS } from '../../lib/sections.ts';
import { categoryExistsInSection } from '../categories/categories.service.ts';
import {
  assertNewEntryCollections,
  deleteEntry,
  getEntryExtras,
  getEntryExtrasOf,
  getEntryImages,
} from '../entries/entries.service.ts';
import { NO_ENTRY_EXTRAS, type DeleteEntryQuery, type EntryExtras } from '../entries/entries.type.ts';
import { legoRepository, type LegoSetRow } from './lego.repository.ts';
import type {
  CreateLegoSet,
  LegoSetDetailResponse,
  LegoSetListResponse,
  LegoSetResponse,
  ListLegoSetsQuery,
  UpdateLegoSet,
} from './lego.schema.ts';

const ENTITY = SECTION_ENTRY_NOUNS[LEGO_SECTION];

const log = logger.child({ module: 'lego' });

function toResponse(row: LegoSetRow, extras: EntryExtras): LegoSetResponse {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    setNumber: row.setNumber,
    pieceCount: row.pieceCount,
    year: row.year,
    primaryImage: extras.primaryImage,
    collections: extras.collections,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function toSingleResponse(row: LegoSetRow): Promise<LegoSetResponse> {
  return toResponse(row, await getEntryExtrasOf(row.id));
}

// A category (the set's theme) that does not exist, or is another section's, is the caller's input error: 400.
async function assertCategory(categoryId: number | null | undefined): Promise<void> {
  const isSet = categoryId !== undefined && categoryId !== null;

  if (isSet && !(await categoryExistsInSection(categoryId, LEGO_SECTION))) {
    throw new BadRequestError(`Category ${categoryId} does not exist in the set's section (Lego)`);
  }
}

function setNumberTakenError(setNumber: string, existingId: number | undefined): ConflictError {
  return new ConflictError(`Another set already has the set number ${setNumber}`, existingId);
}

// A set number another set already has is a 409 that names it; `setId` is the set being updated (it may keep its own).
async function assertSetNumberFree(setNumber: string | null | undefined, setId?: number): Promise<void> {
  if (!setNumber) return;

  const existingId = await legoRepository.findIdBySetNumber(setNumber);
  const isOtherSet = existingId !== undefined && existingId !== setId;

  if (isOtherSet) throw setNumberTakenError(setNumber, existingId);
}

// The write, with the partial unique index as the last word: another set that took the set number after the check
// above (two saves at once) gets the same 409 in words, not the generic one.
async function withSetNumberGuard<Row>(setNumber: string | null | undefined, write: () => Promise<Row>): Promise<Row> {
  try {
    return await write();
  } catch (error: unknown) {
    // The set number index is the only unique one an entry and its Lego details have.
    const isUniqueClash = isUniqueViolation(error);

    if (setNumber && isUniqueClash)
      throw setNumberTakenError(setNumber, await legoRepository.findIdBySetNumber(setNumber));

    throw error;
  }
}

export async function getLegoSets(query: ListLegoSetsQuery): Promise<LegoSetListResponse> {
  const { data, totalResultNumber } = await legoRepository.list(query);
  const extras = await getEntryExtras(data.map((row) => row.id));

  return {
    data: data.map((row) => toResponse(row, extras.get(row.id) ?? NO_ENTRY_EXTRAS)),
    totalResultNumber,
    currentPage: query.page,
  };
}

export async function getLegoSet(id: number): Promise<LegoSetDetailResponse> {
  const row = await legoRepository.findById(id);

  if (!row) throw new NotFoundError(ENTITY, id);

  const [response, images] = await Promise.all([toSingleResponse(row), getEntryImages(id)]);

  return { ...response, images };
}

export async function addLegoSet(data: CreateLegoSet): Promise<LegoSetResponse> {
  await assertCategory(data.categoryId);
  await assertSetNumberFree(data.setNumber);
  await assertNewEntryCollections(data.collectionIds, LEGO_SECTION);

  const row = await withSetNumberGuard(data.setNumber, () => legoRepository.create(data));

  log.info({ setId: row.id }, 'lego set created');

  return toSingleResponse(row);
}

export async function updateLegoSet(id: number, data: UpdateLegoSet): Promise<LegoSetResponse> {
  const current = await legoRepository.findById(id);

  if (!current) throw new NotFoundError(ENTITY, id);

  await assertCategory(data.categoryId);
  await assertSetNumberFree(data.setNumber, id);

  const row = await withSetNumberGuard(data.setNumber, () => legoRepository.update(id, data));

  if (!row) throw new NotFoundError(ENTITY, id);

  return toSingleResponse(row);
}

// A set in a collection stays unless `force` is set; the rules are every entry's (the entries service).
export async function deleteLegoSet(id: number, query: DeleteEntryQuery): Promise<void> {
  await deleteEntry(id, LEGO_SECTION, query);
}
