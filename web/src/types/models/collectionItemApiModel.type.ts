import type { ItemConditionUtil } from '@app-types/utility';
import type { EntrySummaryApiModel } from './entrySummaryApiModel.type';
import type { EntryDetailsApiModel } from './entryDetailsApiModel.type';
import type { NamedApiModel } from './namedApiModel.type';

export interface CollectionItemApiModel {
  id: number;
  collection: NamedApiModel;
  // What every section's entry has: name, category, image.
  entry: EntrySummaryApiModel;
  // Its section's own facts (a funko's number, a statue's maker...), tagged with the section.
  details: EntryDetailsApiModel;
  quantity: number;
  condition: ItemConditionUtil | null;
  purchasePriceCents: number | null;
  purchaseCurrency: string;
  purchasedAt: string | null;
  notes: string | null;
  tags: NamedApiModel[];
  createdAt: string;
  updatedAt: string;
}

export type CollectionItemId = CollectionItemApiModel['id'];
