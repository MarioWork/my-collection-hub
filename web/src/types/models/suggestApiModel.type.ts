import type { EntrySummaryApiModel } from './entrySummaryApiModel.type';
import type { FunkoSummaryApiModel } from './funkoSummaryApiModel.type';
import type { SectionNamedApiModel } from './sectionNamedApiModel.type';

export interface SuggestApiModel {
  funkos: FunkoSummaryApiModel[];
  // The other requested sections' entries whose name or category matches.
  entries: EntrySummaryApiModel[];
  categories: SectionNamedApiModel[];
  series: SectionNamedApiModel[];
  collections: SectionNamedApiModel[];
  tags: SectionNamedApiModel[];
}
