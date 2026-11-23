import type { BookFormatUtil } from '@app-types/utility';
import type { NamedApiModel } from './namedApiModel.type';
import type { PrimaryImageApiModel } from './primaryImageApiModel.type';

// A book: an entry of the Books section. Only the name is required; the rest may be empty. The ISBN comes without
// hyphens or spaces.
export interface BookApiModel {
  id: number;
  name: string;
  category: NamedApiModel | null;
  author: NamedApiModel | null;
  series: NamedApiModel | null;
  isbn: string | null;
  format: BookFormatUtil | null;
  volumeNumber: number | null;
  primaryImage: PrimaryImageApiModel | null;
  collections: NamedApiModel[];
  createdAt: string;
  updatedAt: string;
}

export type BookId = BookApiModel['id'];
