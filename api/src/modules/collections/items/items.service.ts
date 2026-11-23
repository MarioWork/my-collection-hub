import { InternalError } from '../../../lib/errors.ts';
import { BadRequestError, ConflictError, NotFoundError } from '../../../lib/httpErrors.ts';
import { getFunkoSummaries, getFunkoSummary } from '../../funkos/basics/basics.service.ts';
import type { Section } from '../../../lib/sections.ts';
import { type FunkoSummary } from '../../funkos/funkos.type.ts';
import { assertTagsInSection } from '../../tags/tags.service.ts';
import { getCollection } from '../basics/basics.service.ts';
import { itemsRepository, type ItemRow, type TagRow } from './items.repository.ts';
import type {
  CollectionItemListResponse,
  CollectionItemResponse,
  CreateCollectionItem,
  ListAllItemsQuery,
  ListCollectionItemsQuery,
  MoveCollectionItem,
  UpdateCollectionItem,
} from './items.schema.ts';

const ENTITY = 'Collection item';

function toResponse(row: ItemRow, funko: FunkoSummary, itemTags: TagRow[]): CollectionItemResponse {
  return {
    id: row.id,
    collection: { id: row.collectionId, name: row.collectionName },
    funko,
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

// Funko summaries and tags for a whole page come from two queries, not two per row.
async function toResponses(rows: ItemRow[]): Promise<CollectionItemResponse[]> {
  const [funkosById, tagsByItem] = await Promise.all([
    getFunkoSummaries(rows.map((row) => row.funkoId)),
    itemsRepository.tagsByItemIds(rows.map((row) => row.id)),
  ]);

  return rows.flatMap((row) => {
    const funko = funkosById.get(row.funkoId);

    return funko ? [toResponse(row, funko, tagsByItem.get(row.id) ?? [])] : [];
  });
}

async function toSingleResponse(row: ItemRow | undefined, id: number): Promise<CollectionItemResponse> {
  if (!row) throw new NotFoundError(ENTITY, id);

  const [response] = await toResponses([row]);

  if (!response) throw new NotFoundError(ENTITY, id);

  return response;
}

// Both answer NotFoundError (404) through the other module's get when the id does not exist.
async function assertCollectionExists(collectionId: number): Promise<void> {
  await getCollection(collectionId);
}

// The section of an existing collection: its items' entries and tags must be in it.
async function collectionSection(collectionId: number): Promise<Section> {
  const collection = await getCollection(collectionId);

  return collection.section;
}

// The section of an existing funko's entry; NotFoundError (404) through the funkos service when there is none.
async function entrySection(funkoId: number): Promise<Section> {
  await getFunkoSummary(funkoId);

  const section = await itemsRepository.entrySection(funkoId);

  if (!section) throw new NotFoundError('Funko', funkoId);

  return section;
}

// An item's collection is in its entry's section: 400 otherwise.
function assertCollectionFitsEntry(collectionId: number, collectionSection: Section, entrySection: Section): void {
  const isSameSection = collectionSection === entrySection;

  if (!isSameSection) throw new BadRequestError(`Collection ${collectionId} is in another section than the entry`);
}

async function assertNotAlreadyInCollection(collectionId: number, funkoId: number): Promise<void> {
  const existing = await itemsRepository.findIdByFunko(collectionId, funkoId);

  if (existing) throw new ConflictError('This funko is already in the collection', existing.id);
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
  await assertCollectionExists(collectionId);

  return getAllItems({ ...query, collectionId: [collectionId] });
}

export async function getAllItems(query: ListAllItemsQuery): Promise<CollectionItemListResponse> {
  const { data, totalResultNumber } = await itemsRepository.list(query);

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

  assertCollectionFitsEntry(collectionId, section, await entrySection(data.funkoId));
  await assertTagsInSection(tagIds ?? [], section);
  await assertNotAlreadyInCollection(collectionId, data.funkoId);

  const row = await itemsRepository.create({ ...data, collectionId }, [...new Set(tagIds ?? [])]);

  if (!row) throw new InternalError('The collection item was not found right after its insert');

  return toSingleResponse(row, row.id);
}

// `tagIds` replaces the whole set; leaving it out keeps the tags as they are. An unknown tag answers 404, a tag of
// another section 400.
export async function updateCollectionItem(
  collectionId: number,
  itemId: number,
  { tagIds, ...data }: UpdateCollectionItem,
): Promise<CollectionItemResponse> {
  const current = await findItem(collectionId, itemId);

  if (tagIds) await assertTagsInSection(tagIds, await entrySection(current.funkoId));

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
    await entrySection(current.funkoId),
  );
  await assertNotAlreadyInCollection(toCollectionId, current.funkoId);

  const row = await itemsRepository.move(itemId, toCollectionId);

  return toSingleResponse(row, itemId);
}

export async function deleteCollectionItem(collectionId: number, itemId: number): Promise<void> {
  const deleted = await itemsRepository.delete(collectionId, itemId);

  if (!deleted) throw new NotFoundError(ENTITY, itemId);
}
