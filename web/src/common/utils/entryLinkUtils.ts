import type { CategoryId, EntryId, SeriesId, TagId } from '@app-types/models';
import type { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import type { BookApiSearchFields } from '@services/bookService/bookService';
import { FunkoApiSearchFields } from '@services/funkoService/funkoService';
import type { LegoSetApiSearchFields } from '@services/legoSetService/legoSetService';
import type { MediaApiSearchFields } from '@services/mediaService/mediaService';
import type { StatueApiSearchFields } from '@services/statueService/statueService';

// A search field every section's list reads: the value its service's search fields all share.
type EveryListSearchField = FunkoApiSearchFields &
  StatueApiSearchFields &
  BookApiSearchFields &
  MediaApiSearchFields &
  LegoSetApiSearchFields;

// A search field of the lists that have series (Funko and Books).
type SeriesListSearchField = FunkoApiSearchFields & BookApiSearchFields;

// Typed by every service that reads them, so a service that renames one no longer compiles here.
const CATEGORY_ID_PARAM: EveryListSearchField = FunkoApiSearchFields.CATEGORY_ID;
const TAG_ID_PARAM: EveryListSearchField = FunkoApiSearchFields.TAG_ID;
const SERIES_ID_PARAM: SeriesListSearchField = FunkoApiSearchFields.SERIES_ID;
// The search every section's list reads under the same name (its search box, the global search's "All … matching").
export const LIST_QUERY_PARAM: EveryListSearchField = FunkoApiSearchFields.QUERY;

type LinkedEntry = { id: EntryId; section: SectionUtil };

// An entry's own page, in its own section (an item, a search hit or a recent add links there).
export function entryDetailPath({ id, section }: LinkedEntry): string {
  return sectionRoutesPaths(section).entries.detail(String(id));
}

// A section's list narrowed to one category.
export function entriesInCategoryPath(section: SectionUtil, categoryId: CategoryId): string {
  return `${sectionRoutesPaths(section).entries.BASE}?${CATEGORY_ID_PARAM}=${categoryId}`;
}

// A section's list narrowed to one series.
export function entriesInSeriesPath(section: SectionUtil, seriesId: SeriesId): string {
  return `${sectionRoutesPaths(section).entries.BASE}?${SERIES_ID_PARAM}=${seriesId}`;
}

// A section's list narrowed to the entries with a copy carrying one tag (a storage box).
export function entriesWithTagPath(section: SectionUtil, tagId: TagId): string {
  return `${sectionRoutesPaths(section).entries.BASE}?${TAG_ID_PARAM}=${tagId}`;
}

// A section's list searched for the query, as its own search box would (the search's "All … matching").
export function entriesMatchingPath(section: SectionUtil, query: string): string {
  return `${sectionRoutesPaths(section).entries.BASE}?${LIST_QUERY_PARAM}=${encodeURIComponent(query)}`;
}
