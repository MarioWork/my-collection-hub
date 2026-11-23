import type { NamedApiModel } from './namedApiModel.type';
import type { PrimaryImageApiModel } from './primaryImageApiModel.type';

// A statue: an entry of the Statues section. Only the name is required; category, maker and scale may be empty.
export interface StatueApiModel {
  id: number;
  name: string;
  category: NamedApiModel | null;
  maker: NamedApiModel | null;
  scale: NamedApiModel | null;
  primaryImage: PrimaryImageApiModel | null;
  collections: NamedApiModel[];
  createdAt: string;
  updatedAt: string;
}

export type StatueId = StatueApiModel['id'];
