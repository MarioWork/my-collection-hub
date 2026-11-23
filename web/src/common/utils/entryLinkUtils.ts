import type { CategoryId, EntryId } from '@app-types/models';
import type { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { FunkoApiSearchFields } from '@services/funkoService/funkoService';

// Every section's catalogue narrows by category with the same search param as the funko list.
const CATEGORY_ID_PARAM = FunkoApiSearchFields.CATEGORY_ID;

type LinkedEntry = { id: EntryId; section: SectionUtil };

// An entry's own page, in its own section (an item, a search hit or a recent add links there).
export function entryDetailPath({ id, section }: LinkedEntry): string {
  return sectionRoutesPaths(section).catalogue.detail(String(id));
}

// A section's catalogue narrowed to one category.
export function entriesInCategoryPath(section: SectionUtil, categoryId: CategoryId): string {
  return `${sectionRoutesPaths(section).catalogue.BASE}?${CATEGORY_ID_PARAM}=${categoryId}`;
}
