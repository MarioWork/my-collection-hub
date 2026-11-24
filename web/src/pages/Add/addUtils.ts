import type { CollectionId, FunkoApiModel, TagId } from '@app-types/models';
import type { CreateCollectionItem } from '@services/collectionItemService/collectionItemService.type';

export const AddStepUtil = {
  FORM: 'form',
  SAVED: 'saved',
} as const;
export type AddStepUtil = (typeof AddStepUtil)[keyof typeof AddStepUtil];

// What the saved card shows: the funko as it is now (images, lists).
export type AddResult = {
  funko: FunkoApiModel;
};

// What a fresh form starts with: the section's default collection on arrival; after "Add another", the category,
// collections and tags of the funko just saved, for filling one box in a row. Kept in memory only, never on the
// device, so the next visit starts from the default again.
export type AddFormStart = {
  categoryId: string;
  collectionIds: CollectionId[];
  tagIds: TagId[];
};

// What every copy of the new funko holds, one per ticked collection: how many, condition, price, date, tags, notes.
export type AddCopy = Omit<CreateCollectionItem, 'entryId'>;
