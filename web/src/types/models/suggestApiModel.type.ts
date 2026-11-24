import type { SectionNamedApiModel } from './sectionNamedApiModel.type';
import type { SuggestEntryApiModel } from './suggestEntryApiModel.type';

export interface SuggestApiModel {
  // Each requested section's first few entries found by its own list search, section by section.
  entries: SuggestEntryApiModel[];
  categories: SectionNamedApiModel[];
  series: SectionNamedApiModel[];
  collections: SectionNamedApiModel[];
  tags: SectionNamedApiModel[];
}
