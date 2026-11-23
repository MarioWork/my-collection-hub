import type { EntryImageApiModel } from './entryImageApiModel.type';
import type { LegoSetApiModel } from './legoSetApiModel.type';

export interface LegoSetDetailApiModel extends LegoSetApiModel {
  images: EntryImageApiModel[];
}
