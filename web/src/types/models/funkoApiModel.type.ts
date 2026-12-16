import type { FunkoMatchFieldUtil } from '@app-types/utility';
import type { FunkoSummaryApiModel } from './funkoSummaryApiModel.type';
import type { NamedApiModel } from './namedApiModel.type';

export interface FunkoApiModel extends FunkoSummaryApiModel {
  // The box's UPC or EAN, digits only; null when none was saved.
  barcode: string | null;
  collections: NamedApiModel[];
  matchedOn?: FunkoMatchFieldUtil[];
  createdAt: string;
  updatedAt: string;
}

export type FunkoId = FunkoApiModel['id'];
