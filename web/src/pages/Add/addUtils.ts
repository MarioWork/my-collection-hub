import { number } from 'yup';
import type { CollectionId, FunkoApiModel } from '@app-types/models';
import type { CreateCollectionItem } from '@services/collectionItemService/collectionItemService.type';

export const AddStepUtil = {
  FORM: 'form',
  SAVED: 'saved',
} as const;
export type AddStepUtil = (typeof AddStepUtil)[keyof typeof AddStepUtil];

// What the saved card shows: the funko as it is now (photos, lists).
export type AddResult = {
  funko: FunkoApiModel;
};

// One copy going into one collection on Save: which collection, and what you know about that copy.
export type AddItem = Omit<CreateCollectionItem, 'entryId'> & { collectionId: CollectionId };

export const collectionIdSchema = number().integer().positive().required();
