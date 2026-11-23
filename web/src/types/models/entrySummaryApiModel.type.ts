import type { SectionUtil } from '@app-types/utility';
import type { NamedApiModel } from './namedApiModel.type';
import type { PrimaryImageApiModel } from './primaryImageApiModel.type';

// Any entry, of any section, as items, search and recent adds embed it: what every section has.
export interface EntrySummaryApiModel {
  id: number;
  section: SectionUtil;
  name: string;
  category: NamedApiModel | null;
  primaryImage: PrimaryImageApiModel | null;
}

export type EntryId = EntrySummaryApiModel['id'];
