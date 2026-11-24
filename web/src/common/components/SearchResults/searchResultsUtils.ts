import type { SectionNamedApiModel, SuggestEntryApiModel } from '@app-types/models';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { getEntryDetailsFacts } from '@utils/entryDetailsUtils';
import { entriesInCategoryPath, entriesInSeriesPath, entriesWithTagPath } from '@utils/entryLinkUtils';

const DETAIL_SEPARATOR = ' · ';

export type SearchGroup = {
  heading: string;
  entries: SectionNamedApiModel[];
  toPath: (entry: SectionNamedApiModel) => string;
};

// Where each kind of hit leads, in the hit's own section: a category, series or tag filters that section's list, a
// collection opens.
export const categoryPath = ({ id, section }: SectionNamedApiModel) => entriesInCategoryPath(section, id);

export const seriesPath = ({ id, section }: SectionNamedApiModel) => entriesInSeriesPath(section, id);

export const collectionPath = ({ id, section }: SectionNamedApiModel) =>
  sectionRoutesPaths(section).collections.detail(String(id));

export const tagPath = ({ id, section }: SectionNamedApiModel) => entriesWithTagPath(section, id);

// A hit's line under its name: its section's facts, as a copy's card shows them ("Sideshow · 1:4"); its category
// when they are all empty.
export function suggestEntryDetailLine({ details, category }: SuggestEntryApiModel): string {
  const line = getEntryDetailsFacts(details).join(DETAIL_SEPARATOR);

  return line || (category?.name ?? '');
}

// One result row: the whole row is the link.
export const RESULT_LINK_CLASS =
  'flex min-h-11 items-center gap-3 rounded-lg px-2 py-1.5 text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring';
