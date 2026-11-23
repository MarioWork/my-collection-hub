import type { SectionNamedApiModel } from '@app-types/models';
import { FUNKO_ROUTES_PATHS, sectionRoutesPaths } from '@application/routes/routesUtils';
import { ItemApiSearchFields } from '@services/collectionItemService/collectionItemService';
import { FunkoApiSearchFields } from '@services/funkoService/funkoService';

export type SearchGroup = {
  heading: string;
  entries: SectionNamedApiModel[];
  toPath: (entry: SectionNamedApiModel) => string;
};

// Where each kind of hit leads, in the hit's own section: a category or series filters that section's catalogue, a
// tag filters its items, a collection opens.
export const categoryPath = ({ id, section }: SectionNamedApiModel) =>
  `${sectionRoutesPaths(section).catalogue.BASE}?${FunkoApiSearchFields.CATEGORY_ID}=${id}`;

export const seriesPath = ({ id, section }: SectionNamedApiModel) =>
  `${sectionRoutesPaths(section).catalogue.BASE}?${FunkoApiSearchFields.SERIES_ID}=${id}`;

export const collectionPath = ({ id, section }: SectionNamedApiModel) =>
  sectionRoutesPaths(section).collections.detail(String(id));

export const tagPath = ({ id, section }: SectionNamedApiModel) =>
  `${sectionRoutesPaths(section).ITEMS}?${ItemApiSearchFields.TAG_ID}=${id}`;

// The funkos only come from the Funko section.
export const allFunkosPath = (query: string) =>
  `${FUNKO_ROUTES_PATHS.BASE}?${FunkoApiSearchFields.QUERY}=${encodeURIComponent(query)}`;

// One result row: the whole row is the link.
export const RESULT_LINK_CLASS =
  'flex min-h-11 items-center gap-3 rounded-lg px-2 py-1.5 text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring';
