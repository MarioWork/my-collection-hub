import { mixed } from 'yup';
import { ManagedListUtil, SectionUtil, type LiveSectionUtil } from '@app-types/utility';

// The sections with pages of their own: the one list the routes, the navigation, the Home cards, the global search
// and the recent adds are built from. The others are not built yet, so the app does not show them at all. Making a
// section live = adding it here, plus its own pages (featureRoutes/sectionRoutes.tsx, SECTION_OWN_ROUTES), its
// recent adds (pages/Home/homeUtils.ts) and its managed lists below.
export const LIVE_SECTIONS = [
  SectionUtil.FUNKO,
  SectionUtil.STATUES,
  SectionUtil.MEDIA,
  SectionUtil.LEGO,
  SectionUtil.BOOKS,
] as const;

// What each section is called on screen.
export const SECTION_LABELS: Record<SectionUtil, string> = {
  [SectionUtil.FUNKO]: 'Funko',
  [SectionUtil.STATUES]: 'Statues',
  [SectionUtil.BOOKS]: 'Books',
  [SectionUtil.MEDIA]: 'Media',
  [SectionUtil.LEGO]: 'Lego',
};

// What a section calls its entries, as the navigation names its catalogue.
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
export const SECTION_MANAGED_LISTS: Record<LiveSectionUtil, ManagedListUtil[]> = {
  [SectionUtil.FUNKO]: [ManagedListUtil.CATEGORIES, ManagedListUtil.SERIES],
  [SectionUtil.STATUES]: [ManagedListUtil.CATEGORIES, ManagedListUtil.MAKERS, ManagedListUtil.SCALES],
  [SectionUtil.MEDIA]: [ManagedListUtil.CATEGORIES, ManagedListUtil.PLATFORMS],
  [SectionUtil.BOOKS]: [ManagedListUtil.CATEGORIES, ManagedListUtil.AUTHORS, ManagedListUtil.SERIES],
  [SectionUtil.LEGO]: [ManagedListUtil.CATEGORIES],
};

// A list name from the URL that this section really has; anything else is not one of its lists.
export function managedListOf(section: LiveSectionUtil, value: string | undefined): ManagedListUtil | undefined {
  return SECTION_MANAGED_LISTS[section].find((list) => list === value);
}

// The section a create request names: the API refuses one it does not know.
export const sectionSchema = mixed<SectionUtil>().oneOf(Object.values(SectionUtil)).required();
