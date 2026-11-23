import type { NamedApiModel } from './namedApiModel.type';
import type { PrimaryImageApiModel } from './primaryImageApiModel.type';

// A Lego set: an entry of the Lego section. Only the name is required; its category is its theme. The set number is
// as printed on the box ("75192", "10294-1") and no two sets share one.
export interface LegoSetApiModel {
  id: number;
  name: string;
  category: NamedApiModel | null;
  setNumber: string | null;
  pieceCount: number | null;
  year: number | null;
  primaryImage: PrimaryImageApiModel | null;
  collections: NamedApiModel[];
  createdAt: string;
  updatedAt: string;
}

export type LegoSetId = LegoSetApiModel['id'];
