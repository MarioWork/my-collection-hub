import { mixed } from 'yup';
import { ManagedListUtil, SectionUtil } from '@app-types/utility';

// The sections with pages of their own, in their order on screen: the one list the routes, the navigation, the Home
// cards, the global search and the recent adds are built from.
export const LIVE_SECTIONS: readonly SectionUtil[] = [
  SectionUtil.FUNKO,
  SectionUtil.STATUES,
  SectionUtil.MEDIA,
  SectionUtil.LEGO,
  SectionUtil.BOOKS,
];

// What each section is called on screen.
export const SECTION_LABELS: Record<SectionUtil, string> = {
  [SectionUtil.FUNKO]: 'Funko',
  [SectionUtil.STATUES]: 'Statues',
  [SectionUtil.BOOKS]: 'Books',
  [SectionUtil.MEDIA]: 'Media',
  [SectionUtil.LEGO]: 'Lego',
};

// What a section calls its entries: the name of its list (never "catalogue", and not "items": an item is a copy).
export const SECTION_ENTRY_LABELS: Record<SectionUtil, string> = {
  [SectionUtil.FUNKO]: 'Funkos',
  [SectionUtil.STATUES]: 'Statues',
  [SectionUtil.BOOKS]: 'Books',
  [SectionUtil.MEDIA]: 'Titles',
  [SectionUtil.LEGO]: 'Sets',
};

// What one of a section's entries is called in a sentence ("No statue is in Marvel yet").
export const SECTION_ENTRY_NOUNS: Record<SectionUtil, string> = {
  [SectionUtil.FUNKO]: 'funko',
  [SectionUtil.STATUES]: 'statue',
  [SectionUtil.BOOKS]: 'book',
  [SectionUtil.MEDIA]: 'title',
  [SectionUtil.LEGO]: 'set',
};

// What a section calls its categories in a sentence ("Sets still use this theme"). Mirrors the API's
// SECTION_CATEGORY_NOUNS.
export const SECTION_CATEGORY_NOUNS: Record<SectionUtil, string> = {
  [SectionUtil.FUNKO]: 'category',
  [SectionUtil.STATUES]: 'category',
  [SectionUtil.BOOKS]: 'category',
  [SectionUtil.MEDIA]: 'category',
  [SectionUtil.LEGO]: 'theme',
};

// The managed lists on each live section's Configurations page, in order.
export const SECTION_MANAGED_LISTS: Record<SectionUtil, ManagedListUtil[]> = {
  [SectionUtil.FUNKO]: [ManagedListUtil.CATEGORIES, ManagedListUtil.SERIES],
  [SectionUtil.STATUES]: [ManagedListUtil.CATEGORIES, ManagedListUtil.MAKERS, ManagedListUtil.SCALES],
  [SectionUtil.MEDIA]: [ManagedListUtil.CATEGORIES, ManagedListUtil.PLATFORMS],
  [SectionUtil.BOOKS]: [ManagedListUtil.CATEGORIES, ManagedListUtil.AUTHORS, ManagedListUtil.SERIES],
  [SectionUtil.LEGO]: [ManagedListUtil.CATEGORIES],
};

// A list name from the URL that this section really has; anything else is not one of its lists.
export function managedListOf(section: SectionUtil, value: string | undefined): ManagedListUtil | undefined {
  return SECTION_MANAGED_LISTS[section].find((list) => list === value);
}

// Whether the section's lists offer the export menus. The export files (`/export/funkos.*` and the whole-list ones)
// hold funkos only, so only the Funko section has them; the full backup in Settings covers every section.
export function hasListExports(section: SectionUtil): boolean {
  return section === SectionUtil.FUNKO;
}

// The section a create request names: the API refuses one it does not know.
export const sectionSchema = mixed<SectionUtil>().oneOf(Object.values(SectionUtil)).required();
