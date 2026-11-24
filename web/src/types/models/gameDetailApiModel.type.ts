import type { EntryImageApiModel } from './entryImageApiModel.type';
import type { GameApiModel } from './gameApiModel.type';

export interface GameDetailApiModel extends GameApiModel {
  images: EntryImageApiModel[];
}
