import { number, object, type InferType } from 'yup';
import { DEFAULT_FIRST_PAGE, type JSONResponseUtil } from '@app-types/utility';
import type { CollectionId, CollectionItemApiModel, EntryId, NamedApiModel } from '@app-types/models';
import collectionItemService, { ItemApiSearchFields } from '@services/collectionItemService/collectionItemService';
import { CreateCollectionItemSchema } from '@services/collectionItemService/collectionItemService.type';
import { newItemPayload } from '@utils/newItemUtils';

// The entry's item, if any, is the one match: an entry sits in a collection at most once.
const SINGLE_ITEM_PAGE_SIZE = '1';

// An entry as its page knows it: which collections it is in.
type EntryWithCollections = { id: EntryId; collections: NamedApiModel[] };

// What an entry page's membership action receives: the collection to add the entry to, or take it out of.
export const MembershipSchema = object({
  collectionId: number().integer().positive().required(),
});

export type Membership = InferType<typeof MembershipSchema>;

// Files any section's entry in a collection, one copy and nothing else known (an entry page's Owned / Wishlist
// toggle and Lists menu).
export async function addEntryToCollection(entryId: EntryId, collectionId: CollectionId): Promise<JSONResponseUtil> {
  const item = await CreateCollectionItemSchema.validate(newItemPayload(entryId));

  return collectionItemService.addCollectionItem(collectionId, item);
}

// The entry's one item in that collection, or undefined when it is not in it.
export async function findEntryItem(
  entryId: EntryId,
  collectionId: CollectionId,
): Promise<CollectionItemApiModel | undefined> {
  const fields = {
    pagination: { page: DEFAULT_FIRST_PAGE, size: SINGLE_ITEM_PAGE_SIZE },
    [ItemApiSearchFields.ENTRY_ID]: String(entryId),
  };
  const items = await collectionItemService.getCollectionItems(collectionId, fields);

  return items.data[0];
}

// The entry's copies, one per collection it is in (its page, its Edit form), in the order of its collections. There
// is no list of items across collections, so each comes from its own collection.
export async function getEntryItems({ id, collections }: EntryWithCollections): Promise<CollectionItemApiModel[]> {
  const items = await Promise.all(collections.map((collection) => findEntryItem(id, collection.id)));

  return items.filter((item): item is CollectionItemApiModel => item !== undefined);
}

// The entry's one item in that collection, removed. Nothing to remove is a failure; its last copy is refused by the
// API (409 LAST_COPY), and the page then offers to delete the entry instead.
export async function removeEntryFromCollection(
  entryId: EntryId,
  collectionId: CollectionId,
): Promise<JSONResponseUtil> {
  const item = await findEntryItem(entryId, collectionId);

  if (!item) return { success: false };

  return collectionItemService.deleteCollectionItem(collectionId, item.id);
}
