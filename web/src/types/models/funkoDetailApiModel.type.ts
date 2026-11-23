import type { FunkoApiModel } from './funkoApiModel.type';
import type { EntryImageApiModel } from './entryImageApiModel.type';

export interface FunkoDetailApiModel extends FunkoApiModel {
  images: EntryImageApiModel[];
}
