import type { GameFormatUtil } from '@app-types/utility';
import type { NamedApiModel } from './namedApiModel.type';
import type { PrimaryImageApiModel } from './primaryImageApiModel.type';

// A game: an entry of the Games section. Only the name is required; the rest may be empty. Its category is shown as
// its genre.
export interface GameApiModel {
  id: number;
  name: string;
  category: NamedApiModel | null;
  platform: NamedApiModel | null;
  format: GameFormatUtil | null;
  year: number | null;
  primaryImage: PrimaryImageApiModel | null;
  collections: NamedApiModel[];
  createdAt: string;
  updatedAt: string;
}

export type GameId = GameApiModel['id'];
