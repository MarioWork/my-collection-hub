import { BadRequestError, NotFoundError } from '../../lib/httpErrors.ts';
import { logger } from '../../lib/logger.ts';
import { MEDIA_SECTION, SECTION_ENTRY_NOUNS, type Section } from '../../lib/sections.ts';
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
import { mediaRepository, type MediaTitleRow } from './media.repository.ts';
import type {
  CreateMediaTitle,
  ListMediaTitlesQuery,
  MediaTitleDetailResponse,
  MediaTitleListResponse,
  MediaTitleResponse,
  UpdateMediaTitle,
} from './media.schema.ts';

const ENTITY = SECTION_ENTRY_NOUNS[MEDIA_SECTION];

const log = logger.child({ module: 'media' });

// A category or platform a body points at that does not exist, or is in another section, is the caller's input
// error: 400.
type ReferenceCheck = { label: string; exists: (id: number, section: Section) => Promise<boolean> };

type ReferenceIds = Pick<UpdateMediaTitle, 'categoryId' | 'platformId'>;

const REFERENCE_CHECKS: Record<keyof ReferenceIds, ReferenceCheck> = {
  categoryId: { label: 'Category', exists: categoryExistsInSection },
  platformId: { label: 'Platform', exists: (id, section) => managedValueExistsInSection('PLATFORMS', id, section) },
};

function toResponse(row: MediaTitleRow, extras: EntryExtras): MediaTitleResponse {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    type: row.type,
    format: row.format,
    platform: row.platform,
    year: row.year,
    primaryImage: extras.primaryImage,
    collections: extras.collections,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function toSingleResponse(row: MediaTitleRow): Promise<MediaTitleResponse> {
  return toResponse(row, await getEntryExtrasOf(row.id));
}

// Every id the body sets (not null, not left out) must be one of the Media section's.
async function assertReferences(ids: ReferenceIds): Promise<void> {
  for (const [field, check] of Object.entries(REFERENCE_CHECKS) as [keyof ReferenceIds, ReferenceCheck][]) {
    const id = ids[field];
    const isSet = id !== undefined && id !== null;

    if (isSet && !(await check.exists(id, MEDIA_SECTION))) {
      throw new BadRequestError(`${check.label} ${id} does not exist in the title's section (Media)`);
    }
  }
}

export async function getMediaTitles(query: ListMediaTitlesQuery): Promise<MediaTitleListResponse> {
  const { data, totalResultNumber } = await mediaRepository.list(query);
  const extras = await getEntryExtras(data.map((row) => row.id));

  return {
    data: data.map((row) => toResponse(row, extras.get(row.id) ?? NO_ENTRY_EXTRAS)),
    totalResultNumber,
    currentPage: query.page,
  };
}

export async function getMediaTitle(id: number): Promise<MediaTitleDetailResponse> {
  const row = await mediaRepository.findById(id);

  if (!row) throw new NotFoundError(ENTITY, id);

  const [response, images] = await Promise.all([toSingleResponse(row), getEntryImages(id)]);

  return { ...response, images };
}

export async function addMediaTitle(data: CreateMediaTitle): Promise<MediaTitleResponse> {
  await assertReferences(data);
  await assertNewEntryCollections(data.collectionIds, MEDIA_SECTION);

  const row = await mediaRepository.create(data);

  log.info({ titleId: row.id }, 'title created');

  return toSingleResponse(row);
}

export async function updateMediaTitle(id: number, data: UpdateMediaTitle): Promise<MediaTitleResponse> {
  const current = await mediaRepository.findById(id);

  if (!current) throw new NotFoundError(ENTITY, id);

  await assertReferences(data);

  const row = await mediaRepository.update(id, data);

  if (!row) throw new NotFoundError(ENTITY, id);

  return toSingleResponse(row);
}

// A title in a collection stays unless `force` is set; the rules are every entry's (the entries service).
export async function deleteMediaTitle(id: number, query: DeleteEntryQuery): Promise<void> {
  await deleteEntry(id, MEDIA_SECTION, query);
}
