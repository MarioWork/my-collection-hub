import type { CollectionApiModel, CollectionId, TagId } from '@app-types/models';

// Where new funkos go, remembered across visits: "Owned, Wishlist · Box 3". Also edited in Settings.
// The collection key holds a comma list of ids (older visits stored a single id, which still parses).
export const ADD_COLLECTION_STORAGE_KEY = 'add.collectionId';
export const ADD_TAGS_STORAGE_KEY = 'add.tagIds';
export const ADD_CATEGORY_STORAGE_KEY = 'add.categoryId';

// Where a new funko goes: at least one collection (an entry exists only while it has a copy in one), and the tags its
// copies start with.
export type AddDestination = {
  collectionIds: CollectionId[];
  tagIds: TagId[];
};

export function parseStoredIds(raw: string): number[] {
  return raw
    .split(',')
    .map(Number)
    .filter((id) => Number.isInteger(id) && id > 0);
}

export function defaultCollectionId(collections: CollectionApiModel[]): CollectionId | undefined {
  return (collections.find((collection) => collection.isDefault) ?? collections[0])?.id;
}
