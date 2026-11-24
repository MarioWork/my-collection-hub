import type { SectionNamedApiModel, SuggestEntryOfApiModel } from '@app-types/models';
import { SectionUtil, type CardDetailsUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { bookCardDetails } from '@utils/bookUtils';
import { entriesInCategoryPath, entriesInSeriesPath, entriesWithTagPath } from '@utils/entryLinkUtils';
import { legoSetCardDetails } from '@utils/legoSetUtils';
import { mediaTitleCardDetails } from '@utils/mediaUtils';
import { statueCardDetails } from '@utils/statueUtils';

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

type SuggestEntryDetails = { [Section in SectionUtil]: (entry: SuggestEntryOfApiModel<Section>) => CardDetailsUtil };

// What each section's hit shows under its name: what its card shows. A new section adds its line here.
const SUGGEST_ENTRY_DETAILS: SuggestEntryDetails = {
  [SectionUtil.FUNKO]: ({ number, category }) => [`#${number}`, category?.name],
  [SectionUtil.STATUES]: statueCardDetails,
  [SectionUtil.BOOKS]: bookCardDetails,
  [SectionUtil.MEDIA]: ({ platform, year, format }) => [platform?.name, ...mediaTitleCardDetails({ year, format })],
  [SectionUtil.LEGO]: legoSetCardDetails,
};

// One hit's line under its name ("Sideshow · 1:4"); its category when its section's details are all empty.
export function suggestEntryDetailLine<Section extends SectionUtil>(entry: SuggestEntryOfApiModel<Section>): string {
  const detailsOf: (entry: SuggestEntryOfApiModel<Section>) => CardDetailsUtil = SUGGEST_ENTRY_DETAILS[entry.section];
  const line = detailsOf(entry)
    .filter((detail) => Boolean(detail))
    .join(DETAIL_SEPARATOR);

  return line || (entry.category?.name ?? '');
}

// One result row: the whole row is the link.
export const RESULT_LINK_CLASS =
  'flex min-h-11 items-center gap-3 rounded-lg px-2 py-1.5 text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring';
