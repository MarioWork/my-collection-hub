import type { ItemConditionUtil } from '@app-types/utility';
import type { EntrySummaryApiModel } from './entrySummaryApiModel.type';
import type { FunkoSummaryApiModel } from './funkoSummaryApiModel.type';
import type { NamedApiModel } from './namedApiModel.type';

export interface CollectionItemApiModel {
  id: number;
  collection: NamedApiModel;
  // What every section's entry has: name, category, image.
  entry: EntrySummaryApiModel;
  // The funko's own facts, for an item of the Funko section; null for any other section's item.
  funko: FunkoSummaryApiModel | null;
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
