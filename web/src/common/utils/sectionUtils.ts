import { mixed } from 'yup';
import { ManagedListUtil, SectionUtil } from '@app-types/utility';
import { countLabel } from './countUtils';

// The sections with pages of their own, in their default order: the routes are built from it. What is listed on
// screen (the navigation, the Home cards and recent adds, the search) follows useVisibleSections, which starts from
// this order and lets Settings hide and reorder sections.
export const LIVE_SECTIONS: readonly SectionUtil[] = [
  SectionUtil.FUNKO,
  SectionUtil.STATUES,
  SectionUtil.MEDIA,
  SectionUtil.GAMES,
  SectionUtil.LEGO,
  SectionUtil.BOOKS,
];

// What each section is called on screen.
export const SECTION_LABELS: Record<SectionUtil, string> = {
  [SectionUtil.FUNKO]: 'Funko',
  [SectionUtil.STATUES]: 'Statues',
  [SectionUtil.BOOKS]: 'Books',
  [SectionUtil.MEDIA]: 'Media',
  [SectionUtil.GAMES]: 'Games',
  [SectionUtil.LEGO]: 'Lego',
};

// What a section calls its entries: the name of its list (never "catalogue", and not "items": an item is a copy).
export const SECTION_ENTRY_LABELS: Record<SectionUtil, string> = {
  [SectionUtil.FUNKO]: 'Funkos',
  [SectionUtil.STATUES]: 'Statues',
  [SectionUtil.BOOKS]: 'Books',
  [SectionUtil.MEDIA]: 'Titles',
  [SectionUtil.GAMES]: 'Games',
  [SectionUtil.LEGO]: 'Sets',
};

// What one of a section's entries is called in a sentence ("No statue is in Marvel yet").
export const SECTION_ENTRY_NOUNS: Record<SectionUtil, string> = {
  [SectionUtil.FUNKO]: 'funko',
  [SectionUtil.STATUES]: 'statue',
  [SectionUtil.BOOKS]: 'book',
  [SectionUtil.MEDIA]: 'title',
  [SectionUtil.GAMES]: 'game',
  [SectionUtil.LEGO]: 'set',
};

// How many of a section's entries, in words: "1 statue", "12 statues", "3 sets".
export function entryCountLabel(section: SectionUtil, count: number): string {
  return countLabel(count, SECTION_ENTRY_NOUNS[section], SECTION_ENTRY_LABELS[section].toLowerCase());
}

// What a section calls its categories in a sentence ("Sets still use this theme"). Mirrors the API's
// SECTION_CATEGORY_NOUNS.
export const SECTION_CATEGORY_NOUNS: Record<SectionUtil, string> = {
  [SectionUtil.FUNKO]: 'category',
  [SectionUtil.STATUES]: 'category',
  [SectionUtil.BOOKS]: 'category',
  [SectionUtil.MEDIA]: 'category',
  [SectionUtil.GAMES]: 'genre',
  [SectionUtil.LEGO]: 'theme',
};

// The managed lists on each live section's Configurations page, in order.
export const SECTION_MANAGED_LISTS: Record<SectionUtil, ManagedListUtil[]> = {
  [SectionUtil.FUNKO]: [ManagedListUtil.CATEGORIES, ManagedListUtil.SERIES],
  [SectionUtil.STATUES]: [ManagedListUtil.CATEGORIES, ManagedListUtil.MAKERS, ManagedListUtil.SCALES],
  [SectionUtil.MEDIA]: [ManagedListUtil.CATEGORIES],
  [SectionUtil.GAMES]: [ManagedListUtil.CATEGORIES, ManagedListUtil.PLATFORMS],
  [SectionUtil.BOOKS]: [ManagedListUtil.CATEGORIES, ManagedListUtil.AUTHORS, ManagedListUtil.SERIES],
  [SectionUtil.LEGO]: [ManagedListUtil.CATEGORIES],
};

// A list name from the URL that this section really has; anything else is not one of its lists.
export function managedListOf(section: SectionUtil, value: string | undefined): ManagedListUtil | undefined {
  return SECTION_MANAGED_LISTS[section].find((list) => list === value);
}

// The section a create request names: the API refuses one it does not know.
export const sectionSchema = mixed<SectionUtil>().oneOf(Object.values(SectionUtil)).required();
