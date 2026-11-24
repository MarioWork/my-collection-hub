import { InternalError } from '../../../lib/errors.ts';
import { BuiltInCollectionError, ConflictError, NotFoundError } from '../../../lib/httpErrors.ts';
import { assertNoLastCopiesIn, getLastCopyEntryIds, deleteEntryFiles } from '../../entries/entries.service.ts';
import { logger } from '../../../lib/logger.ts';
import { basicsRepository, type CollectionRow } from './basics.repository.ts';
import type {
  CollectionListResponse,
  CollectionResponse,
  CreateCollection,
  DeleteCollectionQuery,
  ListCollectionsQuery,
  UpdateCollection,
} from './basics.schema.ts';

const ENTITY = 'Collection';

const log = logger.child({ module: 'collections' });

function toResponse(row: CollectionRow): CollectionResponse {
  return {
    id: row.id,
    section: row.section,
    name: row.name,
    notes: row.notes,
    isDefault: row.isDefault,
    isBuiltIn: row.isBuiltIn,
    itemCount: row.itemCount,
    totalQuantity: row.totalQuantity,
    totalSpentCents: row.totalSpentCents,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getCollections(query: ListCollectionsQuery): Promise<CollectionListResponse> {
  const { data, totalResultNumber } = await basicsRepository.list(query);

  return { data: data.map(toResponse), totalResultNumber, currentPage: query.page };
}

export async function getCollection(id: number): Promise<CollectionResponse> {
  const row = await basicsRepository.findById(id);

  if (!row) throw new NotFoundError(ENTITY, id);

  return toResponse(row);
}

export async function addCollection(data: CreateCollection): Promise<CollectionResponse> {
  const row = await basicsRepository.create(data);

  if (!row) throw new InternalError('The collection was not found right after its insert');

  return toResponse(row);
}

// Unsetting the default directly is refused: make another collection the default instead, which moves the flag.
export async function updateCollection(id: number, data: UpdateCollection): Promise<CollectionResponse> {
  const current = await basicsRepository.findById(id);

  if (!current) throw new NotFoundError(ENTITY, id);

  const isUnsettingDefault = current.isDefault && data.isDefault === false;

  if (isUnsettingDefault) throw new ConflictError('Set another collection as default instead of unsetting this one');

  const row = await basicsRepository.update(id, current.section, data);

  if (!row) throw new NotFoundError(ENTITY, id);

  return toResponse(row);
}

// Owned and Wishlist are part of the app and never go (ADR 0005), whatever their name; nor does the default. Items go
// with the collection (cascade); entries with a copy elsewhere stay. An entry whose last copy is here would be left
// with none: 409 LAST_COPY, or with `force` it is deleted too, images and all. A forced delete only takes the
// entries it was asked about: if another one lost its last copy elsewhere meanwhile, nothing goes and it says to
// try again.
export async function deleteCollection(id: number, { force }: DeleteCollectionQuery): Promise<void> {
  const current = await basicsRepository.findById(id);

  if (!current) throw new NotFoundError(ENTITY, id);
  if (current.isBuiltIn) throw new BuiltInCollectionError(`"${current.name}" is built in and cannot be deleted`);
  if (current.isDefault) throw new ConflictError('The default collection cannot be deleted');

  const allowedEntryIds = force ? await getLastCopyEntryIds(id) : [];
  const result = await basicsRepository.delete(id, allowedEntryIds);

  if (result.status === 'NOT_FOUND') throw new NotFoundError(ENTITY, id);

  if (result.status === 'LAST_COPIES') {
    if (!force) await assertNoLastCopiesIn(current);

    throw new ConflictError('The collection changed while it was being deleted. Try again');
  }

  await deleteEntryFiles(result.deletedEntryIds);

  log.info({ collectionId: id, deletedEntryIds: result.deletedEntryIds }, 'collection deleted');
}
