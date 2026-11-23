import type { EntryImageApiModel } from './entryImageApiModel.type';
import type { StatueApiModel } from './statueApiModel.type';

export interface StatueDetailApiModel extends StatueApiModel {
  images: EntryImageApiModel[];
}
