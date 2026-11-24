import { BadRequestError, NotFoundError } from '../../lib/httpErrors.ts';
import { logger } from '../../lib/logger.ts';
import { STATUES_SECTION, SECTION_ENTRY_NOUNS, type Section } from '../../lib/sections.ts';
import { categoryExistsInSection } from '../categories/categories.service.ts';
import {
  assertNewEntryCollections,
  deleteEntry,
  getEntryExtras,
  getEntryExtrasOf,
  getEntryImages,
} from '../entries/entries.service.ts';
import { NO_ENTRY_EXTRAS, type DeleteEntryQuery, type EntryExtras } from '../entries/entries.type.ts';
import { managedValueExistsInSection } from '../managedLists/managedLists.service.ts';
import { statuesRepository, type StatueRow } from './statues.repository.ts';
import type {
  CreateStatue,
  ListStatuesQuery,
  StatueDetailResponse,
  StatueListResponse,
  StatueResponse,
  UpdateStatue,
} from './statues.schema.ts';

const ENTITY = SECTION_ENTRY_NOUNS[STATUES_SECTION];

const log = logger.child({ module: 'statues' });

// A category, maker or scale a body points at that does not exist, or is in another section, is the caller's input
// error: 400.
type ReferenceCheck = { label: string; exists: (id: number, section: Section) => Promise<boolean> };

type ReferenceIds = Pick<UpdateStatue, 'categoryId' | 'makerId' | 'scaleId'>;

const REFERENCE_CHECKS: Record<keyof ReferenceIds, ReferenceCheck> = {
  categoryId: { label: 'Category', exists: categoryExistsInSection },
  makerId: { label: 'Maker', exists: (id, section) => managedValueExistsInSection('MAKERS', id, section) },
  scaleId: { label: 'Scale', exists: (id, section) => managedValueExistsInSection('SCALES', id, section) },
};

function toResponse(row: StatueRow, extras: EntryExtras): StatueResponse {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    maker: row.maker,
    scale: row.scale,
    primaryImage: extras.primaryImage,
    collections: extras.collections,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function toSingleResponse(row: StatueRow): Promise<StatueResponse> {
  return toResponse(row, await getEntryExtrasOf(row.id));
}

// Every id the body sets (not null, not left out) must be one of the Statues section's.
async function assertReferences(ids: ReferenceIds): Promise<void> {
  for (const [field, check] of Object.entries(REFERENCE_CHECKS) as [keyof ReferenceIds, ReferenceCheck][]) {
    const id = ids[field];
    const isSet = id !== undefined && id !== null;

    if (isSet && !(await check.exists(id, STATUES_SECTION))) {
      throw new BadRequestError(`${check.label} ${id} does not exist in the statue's section (Statues)`);
    }
  }
}

export async function getStatues(query: ListStatuesQuery): Promise<StatueListResponse> {
  const { data, totalResultNumber } = await statuesRepository.list(query);
  const extras = await getEntryExtras(data.map((row) => row.id));

  return {
    data: data.map((row) => toResponse(row, extras.get(row.id) ?? NO_ENTRY_EXTRAS)),
    totalResultNumber,
    currentPage: query.page,
  };
}

export async function getStatue(id: number): Promise<StatueDetailResponse> {
  const row = await statuesRepository.findById(id);

  if (!row) throw new NotFoundError(ENTITY, id);

  const [response, images] = await Promise.all([toSingleResponse(row), getEntryImages(id)]);

  return { ...response, images };
}

export async function addStatue(data: CreateStatue): Promise<StatueResponse> {
  await assertReferences(data);
  await assertNewEntryCollections(data.collectionIds, STATUES_SECTION);

  const row = await statuesRepository.create(data);

  log.info({ statueId: row.id }, 'statue created');

  return toSingleResponse(row);
}

export async function updateStatue(id: number, data: UpdateStatue): Promise<StatueResponse> {
  const current = await statuesRepository.findById(id);

  if (!current) throw new NotFoundError(ENTITY, id);

  await assertReferences(data);

  const row = await statuesRepository.update(id, data);

  if (!row) throw new NotFoundError(ENTITY, id);

  return toSingleResponse(row);
}

// A statue in a collection stays unless `force` is set; the rules are every entry's (the entries service).
export async function deleteStatue(id: number, query: DeleteEntryQuery): Promise<void> {
  await deleteEntry(id, STATUES_SECTION, query);
}
