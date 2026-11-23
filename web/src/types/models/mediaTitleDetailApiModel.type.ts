import type { EntryImageApiModel } from './entryImageApiModel.type';
import type { MediaTitleApiModel } from './mediaTitleApiModel.type';

export interface MediaTitleDetailApiModel extends MediaTitleApiModel {
  images: EntryImageApiModel[];
}
