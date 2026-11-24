import { InternalError } from '../../../lib/errors.ts';
import { assertConditionInSection } from '../../../lib/itemConditions.ts';
import { BadRequestError, ConflictError, NotFoundError } from '../../../lib/httpErrors.ts';
import {
  assertNotLastCopy,
  getEntryDetails,
  getEntrySection,
  getEntrySummaries,
} from '../../entries/entries.service.ts';
import type { EntryDetails } from '../../entries/entries.details.type.ts';
import type { EntrySummary } from '../../entries/entries.type.ts';
import { FUNKO_SECTION, type Section } from '../../../lib/sections.ts';
import { assertTagsInSection } from '../../tags/tags.service.ts';
import { getCollection } from '../basics/basics.service.ts';
import { itemsRepository, type ItemRow, type TagRow } from './items.repository.ts';
import { FUNKO_ONLY_SORT_FIELD } from './items.schema.ts';
import type {
  CollectionItemListResponse,
  CollectionItemResponse,
  CreateCollectionItem,
  ListCollectionItemsQuery,
  MoveCollectionItem,
  UpdateCollectionItem,
} from './items.schema.ts';

const ENTITY = 'Collection item';
const CHANGED_MEANWHILE = 'The item changed while it was being removed. Try again';
const FUNKO_ONLY_SORT_MESSAGE = 'Only a Funko collection sorts by number';

function toResponse(
  row: ItemRow,
  entry: EntrySummary,
  details: EntryDetails,
  itemTags: TagRow[],
): CollectionItemResponse {
  return {
    id: row.id,
    collection: { id: row.collectionId, name: row.collectionName },
    entry,
    details,
    quantity: row.quantity,
    condition: row.condition,
    purchasePriceCents: row.purchasePriceCents,
    purchaseCurrency: row.purchaseCurrency,
    purchasedAt: row.purchasedAt,
    notes: row.notes,
    tags: itemTags,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

// Entry summaries, their section's details and tags for a whole page come from a few queries, not a few per row.
async function toResponses(rows: ItemRow[]): Promise<CollectionItemResponse[]> {
  const entryIds = rows.map((row) => row.entryId);
  const [entriesById, detailsById, tagsByItem] = await Promise.all([
    getEntrySummaries(entryIds),
    getEntryDetails(entryIds),
    itemsRepository.tagsByItemIds(rows.map((row) => row.id)),
  ]);

  return rows.flatMap((row) => {
    const entry = entriesById.get(row.entryId);

    if (!entry) return [];

    const details = detailsById.get(row.entryId);

    if (!details) return [];

    return [toResponse(row, entry, details, tagsByItem.get(row.id) ?? [])];
  });
}

async function toSingleResponse(row: ItemRow | undefined, id: number): Promise<CollectionItemResponse> {
  if (!row) throw new NotFoundError(ENTITY, id);

  const [response] = await toResponses([row]);

  if (!response) throw new NotFoundError(ENTITY, id);

  return response;
}

// The section of an existing collection, whose items' entries and tags must be in it. NotFoundError (404) through
// the collections service when the id does not exist.
async function collectionSection(collectionId: number): Promise<Section> {
  const collection = await getCollection(collectionId);

  return collection.section;
}

// An item's collection is in its entry's section: 400 otherwise.
function assertCollectionFitsEntry(collectionId: number, collectionSection: Section, entrySection: Section): void {
  const isSameSection = collectionSection === entrySection;

  if (!isSameSection) throw new BadRequestError(`Collection ${collectionId} is in another section than the entry`);
}

async function assertNotAlreadyInCollection(collectionId: number, entryId: number): Promise<void> {
  const existing = await itemsRepository.findIdByEntry(collectionId, entryId);

  if (existing) throw new ConflictError('This entry is already in the collection', existing.id);
}

// The item in that collection, or NotFoundError.
async function findItem(collectionId: number, itemId: number): Promise<ItemRow> {
  const current = await itemsRepository.findById(collectionId, itemId);

  if (!current) throw new NotFoundError(ENTITY, itemId);

  return current;
}

export async function getCollectionItems(
  collectionId: number,
  query: ListCollectionItemsQuery,
): Promise<CollectionItemListResponse> {
  const section = await collectionSection(collectionId);
  const isFunkoOnlySort = query.sorting_fields === FUNKO_ONLY_SORT_FIELD;

  if (isFunkoOnlySort && section !== FUNKO_SECTION) throw new BadRequestError(FUNKO_ONLY_SORT_MESSAGE);

  assertConditionInSection(query.condition, section);

  const { data, totalResultNumber } = await itemsRepository.list({ ...query, collectionId: [collectionId] });

  return { data: await toResponses(data), totalResultNumber, currentPage: query.page };
}

export async function getCollectionItem(collectionId: number, itemId: number): Promise<CollectionItemResponse> {
  const row = await itemsRepository.findById(collectionId, itemId);

  return toSingleResponse(row, itemId);
}

export async function addCollectionItem(
  collectionId: number,
  { tagIds, ...data }: CreateCollectionItem,
): Promise<CollectionItemResponse> {
  const section = await collectionSection(collectionId);

  assertCollectionFitsEntry(collectionId, section, await getEntrySection(data.entryId));
  assertConditionInSection(data.condition, section);
  await assertTagsInSection(tagIds ?? [], section);
  await assertNotAlreadyInCollection(collectionId, data.entryId);

  const row = await itemsRepository.create({ ...data, collectionId }, [...new Set(tagIds ?? [])]);

  if (!row) throw new InternalError('The collection item was not found right after its insert');

  return toSingleResponse(row, row.id);
}

// `tagIds` replaces the whole set; leaving it out keeps the tags as they are. An unknown tag answers 404, a tag of
// another section 400, and so does a condition of another section.
export async function updateCollectionItem(
  collectionId: number,
  itemId: number,
  { tagIds, ...data }: UpdateCollectionItem,
): Promise<CollectionItemResponse> {
  const current = await findItem(collectionId, itemId);
  const section = await getEntrySection(current.entryId);

  assertConditionInSection(data.condition, section);

  if (tagIds) await assertTagsInSection(tagIds, section);

  const row = await itemsRepository.update(itemId, data, tagIds ? [...new Set(tagIds)] : undefined);

  return toSingleResponse(row, itemId);
}

// Wishlist → Owned: the row changes collection and keeps its tags, notes and purchase data. Both collections must
// exist and be in the entry's section, so its tags stay in the section too.
export async function moveCollectionItem(
  collectionId: number,
  itemId: number,
  { toCollectionId }: MoveCollectionItem,
): Promise<CollectionItemResponse> {
  const current = await findItem(collectionId, itemId);

  if (toCollectionId === collectionId) throw new BadRequestError('The item is already in that collection');

  assertCollectionFitsEntry(
    toCollectionId,
    await collectionSection(toCollectionId),
    await getEntrySection(current.entryId),
  );
  await assertNotAlreadyInCollection(toCollectionId, current.entryId);

  const row = await itemsRepository.move(collectionId, itemId, current.entryId, toCollectionId);

  return toSingleResponse(row, itemId);
}

// An entry only exists while it has a copy (ADR 0005): its last one answers 409 LAST_COPY and stays.
export async function deleteCollectionItem(collectionId: number, itemId: number): Promise<void> {
  const current = await findItem(collectionId, itemId);
  const result = await itemsRepository.delete(collectionId, itemId);

  if (result === 'NOT_FOUND') throw new NotFoundError(ENTITY, itemId);

  if (result === 'LAST_COPY') {
    await assertNotLastCopy(current.entryId, collectionId);

    // Its other copy came back meanwhile.
    throw new ConflictError(CHANGED_MEANWHILE);
  }
}
