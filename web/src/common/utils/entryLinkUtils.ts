import type { CategoryId, EntryId, SeriesId } from '@app-types/models';
import type { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import type { BookApiSearchFields } from '@services/bookService/bookService';
import { FunkoApiSearchFields } from '@services/funkoService/funkoService';
import type { LegoSetApiSearchFields } from '@services/legoSetService/legoSetService';
import type { MediaApiSearchFields } from '@services/mediaService/mediaService';
import type { StatueApiSearchFields } from '@services/statueService/statueService';

// A search field every section's catalogue reads: the value its service's search fields all share.
type EveryCatalogueSearchField = FunkoApiSearchFields &
  StatueApiSearchFields &
  BookApiSearchFields &
  MediaApiSearchFields &
  LegoSetApiSearchFields;

// A search field of the catalogues that have series (Funko and Books).
type SeriesCatalogueSearchField = FunkoApiSearchFields & BookApiSearchFields;

// Typed by every service that reads them, so a service that renames one no longer compiles here.
const CATEGORY_ID_PARAM: EveryCatalogueSearchField = FunkoApiSearchFields.CATEGORY_ID;
const SERIES_ID_PARAM: SeriesCatalogueSearchField = FunkoApiSearchFields.SERIES_ID;

type LinkedEntry = { id: EntryId; section: SectionUtil };

// An entry's own page, in its own section (an item, a search hit or a recent add links there).
export function entryDetailPath({ id, section }: LinkedEntry): string {
  return sectionRoutesPaths(section).catalogue.detail(String(id));
}

// A section's catalogue narrowed to one category.
export function entriesInCategoryPath(section: SectionUtil, categoryId: CategoryId): string {
  return `${sectionRoutesPaths(section).catalogue.BASE}?${CATEGORY_ID_PARAM}=${categoryId}`;
}

// A section's catalogue narrowed to one series.
export function entriesInSeriesPath(section: SectionUtil, seriesId: SeriesId): string {
  return `${sectionRoutesPaths(section).catalogue.BASE}?${SERIES_ID_PARAM}=${seriesId}`;
}
