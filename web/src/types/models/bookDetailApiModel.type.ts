import type { BookApiModel } from './bookApiModel.type';
import type { EntryImageApiModel } from './entryImageApiModel.type';

export interface BookDetailApiModel extends BookApiModel {
  images: EntryImageApiModel[];
}
