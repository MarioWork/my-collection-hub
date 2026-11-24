import type { MediaFormatUtil, MediaTypeUtil } from '@app-types/utility';
import type { NamedApiModel } from './namedApiModel.type';
import type { PrimaryImageApiModel } from './primaryImageApiModel.type';

// A title: an entry of the Media section (a film, a series, an album). Only the name is required; the rest may be
// empty.
export interface MediaTitleApiModel {
  id: number;
  name: string;
  category: NamedApiModel | null;
  type: MediaTypeUtil | null;
  format: MediaFormatUtil | null;
  year: number | null;
  primaryImage: PrimaryImageApiModel | null;
  collections: NamedApiModel[];
  createdAt: string;
  updatedAt: string;
}

export type MediaTitleId = MediaTitleApiModel['id'];
