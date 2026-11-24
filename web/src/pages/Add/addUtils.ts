import type { FunkoApiModel } from '@app-types/models';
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

// What every copy of the new funko holds, one per ticked collection: how many, condition, price, date, tags, notes.
export type AddCopy = Omit<CreateCollectionItem, 'entryId'>;
