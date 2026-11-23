import { mixed } from 'yup';
import { ManagedListUtil, SectionUtil } from '@app-types/utility';

// The sections with pages of their own: the one list the routes, the navigation, the Home cards, the global search
// and the recent adds are built from. The others are not built yet, so the app does not show them at all. Making a
// section live = adding it here, plus its own pages (featureRoutes/sectionRoutes.tsx, SECTION_OWN_ROUTES), its
// recent adds (pages/Home/homeUtils.ts) and its managed lists below.
export const LIVE_SECTIONS = [SectionUtil.FUNKO] as const;
export type LiveSection = (typeof LIVE_SECTIONS)[number];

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

// The managed lists on each live section's Configurations page, in order.
export const SECTION_MANAGED_LISTS: Record<LiveSection, ManagedListUtil[]> = {
  [SectionUtil.FUNKO]: [ManagedListUtil.CATEGORIES, ManagedListUtil.SERIES],
};

// A list name from the URL that this section really has; anything else is not one of its lists.
export function managedListOf(section: LiveSection, value: string | undefined): ManagedListUtil | undefined {
  return SECTION_MANAGED_LISTS[section].find((list) => list === value);
}

// The section a create request names: the API refuses one it does not know.
export const sectionSchema = mixed<SectionUtil>().oneOf(Object.values(SectionUtil)).required();
