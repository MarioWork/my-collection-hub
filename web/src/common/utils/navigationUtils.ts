import {
  Blocks,
  Book,
  BookOpen,
  Clapperboard,
  Factory,
  FolderHeart,
  Gamepad2,
  House,
  Images,
  LayoutDashboard,
  Library,
  Package,
  PenLine,
  Rows3,
  Ruler,
  Search,
  Settings,
  SlidersHorizontal,
  Tag,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import { SectionUtil } from '@app-types/utility';
import { BASE_ROUTES_PATHS, IMAGE_ROUTES_PATHS, sectionRoutesPaths } from '@application/routes/routesUtils';
import { LIVE_SECTIONS, SECTION_ENTRY_LABELS, SECTION_LABELS } from './sectionUtils';

// One icon per page, shared by the sidebar, the bottom bar and each page's title (PageHeader).
export const PAGE_ICONS = {
  HOME: House,
  OVERVIEW: LayoutDashboard,
  FUNKOS: Package,
  ITEMS: Rows3,
  COLLECTIONS: FolderHeart,
  SEARCH: Search,
  CATEGORIES: Book,
  SERIES: Library,
  MAKERS: Factory,
  SCALES: Ruler,
  PLATFORMS: Gamepad2,
  AUTHORS: PenLine,
  TAGS: Tag,
  CONFIGURATIONS: SlidersHorizontal,
  IMAGES: Images,
  SETTINGS: Settings,
} satisfies Record<string, LucideIcon>;

// One icon per section: its home's title, its card on the Home page and its group in the sidebar.
export const SECTION_ICONS: Record<SectionUtil, LucideIcon> = {
  [SectionUtil.FUNKO]: Package,
  [SectionUtil.STATUES]: Trophy,
  [SectionUtil.BOOKS]: BookOpen,
  [SectionUtil.MEDIA]: Clapperboard,
  [SectionUtil.LEGO]: Blocks,
};

export type NavigationItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  // Active on this exact path only: a section's home, whose path starts every other page of the section.
  isExact?: boolean;
};

// A section's entries in the navigation: its pages, then the lists it manages.
export type SectionNavigation = {
  section: SectionUtil;
  label: string;
  icon: LucideIcon;
  pages: NavigationItem[];
  managePages: NavigationItem[];
};

// The same pages for every section, from its own paths: Overview (its home), its catalogue, All items and
// Collections, then Tags and Configurations.
function sectionNavigationOf(section: SectionUtil): SectionNavigation {
  const paths = sectionRoutesPaths(section);

  return {
    section,
    label: SECTION_LABELS[section],
    icon: SECTION_ICONS[section],
    pages: [
      { label: 'Overview', to: paths.HOME, icon: PAGE_ICONS.OVERVIEW, isExact: true },
      { label: SECTION_ENTRY_LABELS[section], to: paths.catalogue.BASE, icon: SECTION_ICONS[section] },
      { label: 'All items', to: paths.ITEMS, icon: PAGE_ICONS.ITEMS },
      { label: 'Collections', to: paths.collections.BASE, icon: PAGE_ICONS.COLLECTIONS },
    ],
    managePages: [
      { label: 'Tags', to: paths.tags.BASE, icon: PAGE_ICONS.TAGS },
      { label: 'Configurations', to: paths.configurations.BASE, icon: PAGE_ICONS.CONFIGURATIONS },
    ],
  };
}

// Every live section and its pages: in the sidebar on desktop, in the menu on phones.
export const SECTION_NAVIGATION: SectionNavigation[] = LIVE_SECTIONS.map(sectionNavigationOf);

// The pages above every section in the sidebar.
export const GLOBAL_ITEMS: NavigationItem[] = [
  { label: 'Home', to: BASE_ROUTES_PATHS.HOME, icon: PAGE_ICONS.HOME },
  { label: 'Search', to: BASE_ROUTES_PATHS.SEARCH, icon: PAGE_ICONS.SEARCH },
];

const [FIRST_SECTION_PATHS] = LIVE_SECTIONS.map(sectionRoutesPaths);
const [FIRST_SECTION] = LIVE_SECTIONS;

// The four tabs of the phone's bottom bar: Home, the first section's catalogue and collections, Search. Every
// section is in the phone's menu. "Add" is an action, so it is a button, never a tab.
export const BOTTOM_NAV_ITEMS: NavigationItem[] = [
  { label: 'Home', to: BASE_ROUTES_PATHS.HOME, icon: PAGE_ICONS.HOME },
  {
    label: SECTION_ENTRY_LABELS[FIRST_SECTION],
    to: FIRST_SECTION_PATHS.catalogue.BASE,
    icon: SECTION_ICONS[FIRST_SECTION],
  },
  { label: 'Collections', to: FIRST_SECTION_PATHS.collections.BASE, icon: PAGE_ICONS.COLLECTIONS },
  { label: 'Search', to: BASE_ROUTES_PATHS.SEARCH, icon: PAGE_ICONS.SEARCH },
];

// The pages outside every section, below them: in the sidebar on desktop, in the menu on phones.
export const MANAGE_ITEMS: NavigationItem[] = [
  { label: 'Images', to: IMAGE_ROUTES_PATHS.BASE, icon: PAGE_ICONS.IMAGES },
];

// Settings: the sidebar's footer on desktop, the last entry of the phone menu.
export const SETTINGS_ITEM: NavigationItem = {
  label: 'Settings',
  to: BASE_ROUTES_PATHS.SETTINGS,
  icon: PAGE_ICONS.SETTINGS,
};

// The page on screen is the item's path, or below it unless the item is exact.
export function isNavigationItemActive({ to, isExact = false }: NavigationItem, pathname: string): boolean {
  const isSamePath = pathname === to;
  const isBelow = pathname.startsWith(`${to}/`);

  if (isExact) return isSamePath;

  return isSamePath || isBelow;
}

// The section the page on screen belongs to: its home, or any page below it. Undefined outside every section.
export function sectionOfPathname(pathname: string): SectionUtil | undefined {
  return LIVE_SECTIONS.find((section) => {
    const sectionHome = sectionRoutesPaths(section).HOME;

    return pathname === sectionHome || pathname.startsWith(`${sectionHome}/`);
  });
}

export const APP_NAME = 'MyCollectionHub';
