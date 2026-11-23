import type { FunkoSummaryApiModel } from './funkoSummaryApiModel.type';
import type { SectionNamedApiModel } from './sectionNamedApiModel.type';

export interface SuggestApiModel {
  funkos: FunkoSummaryApiModel[];
  categories: SectionNamedApiModel[];
  series: SectionNamedApiModel[];
  collections: SectionNamedApiModel[];
  tags: SectionNamedApiModel[];
}
