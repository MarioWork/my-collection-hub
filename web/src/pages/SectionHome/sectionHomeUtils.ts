import { SectionUtil } from '@app-types/utility';
import type { CategoryId } from '@app-types/models';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { SECTION_ENTRY_LABELS } from '@utils/sectionUtils';

// Every section's list reads the same two URL params: `q` searches every field, `categoryId` narrows to one category.
export const SECTION_SEARCH_PARAM = 'q';
const CATEGORY_PARAM = 'categoryId';

// The words a section's home uses that differ per section.
type SectionHomeWords = {
  // The search box's hint: the fields its list searches.
  searchPlaceholder: string;
  // Its categories, counted ("12 categories", "8 themes").
  categoriesLabel: string;
  // The heading over the category bars.
  categoryBarsHeading: string;
};

export const SECTION_HOME_WORDS: Record<SectionUtil, SectionHomeWords> = {
  [SectionUtil.FUNKO]: {
    searchPlaceholder: 'Name, number, series…',
    categoriesLabel: 'categories',
    categoryBarsHeading: 'By category',
  },
  [SectionUtil.STATUES]: {
    searchPlaceholder: 'Name, maker, scale…',
    categoriesLabel: 'categories',
    categoryBarsHeading: 'By category',
  },
  [SectionUtil.MEDIA]: {
    searchPlaceholder: 'Name, platform…',
    categoriesLabel: 'categories',
    categoryBarsHeading: 'By category',
  },
  [SectionUtil.LEGO]: {
    searchPlaceholder: 'Name, set number, theme…',
    categoriesLabel: 'themes',
    categoryBarsHeading: 'By theme',
  },
  [SectionUtil.BOOKS]: {
    searchPlaceholder: 'Name, author, series, ISBN…',
    categoriesLabel: 'categories',
    categoryBarsHeading: 'By category',
  },
};

// What a section calls its entries in a sentence, plural ("funkos", "titles", "sets").
export function entriesWordOf(section: SectionUtil): string {
  return SECTION_ENTRY_LABELS[section].toLowerCase();
}

// The section's list narrowed to one category: where each category bar links to.
export function entriesInCategoryPath(section: SectionUtil, categoryId: CategoryId): string {
  const searchParams = new URLSearchParams({ [CATEGORY_PARAM]: String(categoryId) });

  return `${sectionRoutesPaths(section).entries.BASE}?${searchParams.toString()}`;
}
