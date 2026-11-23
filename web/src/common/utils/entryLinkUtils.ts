import type { CategoryId, EntryId, SeriesId } from '@app-types/models';
import type { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';

// The search params every section's catalogue reads the same way for its category and series filters.
const CATALOGUE_PARAMS = {
  CATEGORY_ID: 'categoryId',
  SERIES_ID: 'seriesId',
} as const;

type LinkedEntry = { id: EntryId; section: SectionUtil };

// An entry's own page, in its own section (an item, a search hit or a recent add links there).
export function entryDetailPath({ id, section }: LinkedEntry): string {
  return sectionRoutesPaths(section).catalogue.detail(String(id));
}

// A section's catalogue narrowed to one category.
export function entriesInCategoryPath(section: SectionUtil, categoryId: CategoryId): string {
  return `${sectionRoutesPaths(section).catalogue.BASE}?${CATALOGUE_PARAMS.CATEGORY_ID}=${categoryId}`;
}

// A section's catalogue narrowed to one series.
export function entriesInSeriesPath(section: SectionUtil, seriesId: SeriesId): string {
  return `${sectionRoutesPaths(section).catalogue.BASE}?${CATALOGUE_PARAMS.SERIES_ID}=${seriesId}`;
}
