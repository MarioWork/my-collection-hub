import { number, object, type InferType } from 'yup';
import {
  itemConditionSchema,
  itemEntryIdSchema,
  itemCurrencySchema,
  itemNotesSchema,
  itemPriceCentsSchema,
  itemPurchasedAtSchema,
  itemQuantitySchema,
  itemTagIdsSchema,
} from '@utils/itemUtils';

export const CreateCollectionItemSchema = object({
  entryId: itemEntryIdSchema,
  quantity: itemQuantitySchema,
  condition: itemConditionSchema,
  purchasePriceCents: itemPriceCentsSchema,
  purchaseCurrency: itemCurrencySchema,
  purchasedAt: itemPurchasedAtSchema,
  notes: itemNotesSchema,
  tagIds: itemTagIdsSchema,
});

// A patch never changes the entry: move the item or add another instead.
export const UpdateCollectionItemSchema = CreateCollectionItemSchema.omit(['entryId']).partial();

export const MoveCollectionItemSchema = object({
  toCollectionId: number().integer().positive().required(),
});

export type CreateCollectionItem = InferType<typeof CreateCollectionItemSchema>;
export type UpdateCollectionItem = InferType<typeof UpdateCollectionItemSchema>;
export type MoveCollectionItem = InferType<typeof MoveCollectionItemSchema>;
