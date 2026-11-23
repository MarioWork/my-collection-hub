import { array, number, object, type InferType } from 'yup';
import { DEFAULT_FIRST_PAGE, type JSONResponseUtil, type SectionUtil } from '@app-types/utility';
import type { CollectionId, EntryId, NamedApiModel } from '@app-types/models';
import { getAllCollections } from '@api/optionLists';
import collectionItemService, { ItemApiSearchFields } from '@services/collectionItemService/collectionItemService';
import { CreateCollectionItemSchema } from '@services/collectionItemService/collectionItemService.type';
import { newItemPayload } from '@utils/newItemUtils';

// The entry's item, if any, is the one match: an entry sits in a collection at most once.
const SINGLE_ITEM_PAGE_SIZE = '1';

// How many of an entry's items one read brings back (its page, its Edit form): one item per collection, so this is
// far above any real count.
export const ENTRY_ITEMS_PAGE_SIZE = '100';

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

// The entry's one item in that collection, removed. Nothing to remove is a failure.
export async function removeEntryFromCollection(
  entryId: EntryId,
  collectionId: CollectionId,
): Promise<JSONResponseUtil> {
  const fields = {
    pagination: { page: DEFAULT_FIRST_PAGE, size: SINGLE_ITEM_PAGE_SIZE },
    [ItemApiSearchFields.ENTRY_ID]: String(entryId),
  };
  const items = await collectionItemService.getCollectionItems(collectionId, fields);
  const item = items.data[0];

  if (!item) return { success: false };

  return collectionItemService.deleteCollectionItem(collectionId, item.id);
}

// The collections a new entry's Add form ticked.
export const NewEntryCollectionIdsSchema = array(number().integer().positive().required()).required();

// Files a new entry in each ticked collection of its section; the names of those it could not go in.
export async function addNewEntryToCollections(
  entryId: EntryId,
  collectionIds: CollectionId[],
  section: SectionUtil,
): Promise<string[]> {
  const results = await Promise.all(
    collectionIds.map(async (collectionId) => ({
      collectionId,
      result: await addEntryToCollection(entryId, collectionId),
    })),
  );
  const failedIds = results.filter(({ result }) => !result.success).map(({ collectionId }) => collectionId);

  if (failedIds.length === 0) return [];

  const collections = await getAllCollections(section);

  return failedIds.map((id) => collections.find((collection) => collection.id === id)?.name ?? `#${id}`);
}

// The entry is saved but missing from some collections: say which, and point at its page (`existingId`) rather than
// leaving the Add form to save it twice.
export function partlySavedEntry(entry: NamedApiModel, collectionNames: string[]): JSONResponseUtil {
  return {
    success: false,
    error: {
      message: `${entry.name} is saved, but could not go in ${collectionNames.join(', ')}. Add it there from its page.`,
      existingId: entry.id,
    },
  };
}
