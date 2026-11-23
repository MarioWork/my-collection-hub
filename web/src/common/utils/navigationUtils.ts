import {
  Blocks,
  Book,
  BookOpen,
  Clapperboard,
  FolderHeart,
  House,
  Images,
  LayoutDashboard,
  Library,
  Package,
  Rows3,
  Search,
  Settings,
  SlidersHorizontal,
  Tag,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import { SectionUtil } from '@app-types/utility';
import {
  BASE_ROUTES_PATHS,
  COLLECTION_ROUTES_PATHS,
  FUNKO_ROUTES_PATHS,
  IMAGE_ROUTES_PATHS,
  ITEM_ROUTES_PATHS,
  SECTION_ROUTES_PATHS,
  TAG_ROUTES_PATHS,
} from '@application/routes/routesUtils';
import { SECTION_LABELS } from './sectionUtils';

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

// The pages above every section in the sidebar.
export const GLOBAL_ITEMS: NavigationItem[] = [
  { label: 'Home', to: BASE_ROUTES_PATHS.HOME, icon: PAGE_ICONS.HOME },
  { label: 'Search', to: BASE_ROUTES_PATHS.SEARCH, icon: PAGE_ICONS.SEARCH },
];

// The four tabs of the phone's bottom bar. "Add" is an action, so it is a button, never a tab.
export const BOTTOM_NAV_ITEMS: NavigationItem[] = [
  { label: 'Home', to: BASE_ROUTES_PATHS.HOME, icon: PAGE_ICONS.HOME },
  { label: 'Funkos', to: FUNKO_ROUTES_PATHS.BASE, icon: PAGE_ICONS.FUNKOS },
  { label: 'Collections', to: COLLECTION_ROUTES_PATHS.BASE, icon: PAGE_ICONS.COLLECTIONS },
  { label: 'Search', to: BASE_ROUTES_PATHS.SEARCH, icon: PAGE_ICONS.SEARCH },
];

// Every live section (sectionUtils LIVE_SECTIONS) and its pages: in the sidebar on desktop, in the menu on phones.
export const SECTION_NAVIGATION: SectionNavigation[] = [
  {
    section: SectionUtil.FUNKO,
    label: SECTION_LABELS[SectionUtil.FUNKO],
    icon: SECTION_ICONS[SectionUtil.FUNKO],
    pages: [
      {
        label: 'Overview',
        to: SECTION_ROUTES_PATHS.home(SectionUtil.FUNKO),
        icon: PAGE_ICONS.OVERVIEW,
        isExact: true,
      },
      { label: 'Funkos', to: FUNKO_ROUTES_PATHS.BASE, icon: PAGE_ICONS.FUNKOS },
      { label: 'All items', to: ITEM_ROUTES_PATHS.BASE, icon: PAGE_ICONS.ITEMS },
      { label: 'Collections', to: COLLECTION_ROUTES_PATHS.BASE, icon: PAGE_ICONS.COLLECTIONS },
    ],
    managePages: [
      { label: 'Tags', to: TAG_ROUTES_PATHS.BASE, icon: PAGE_ICONS.TAGS },
      {
        label: 'Configurations',
        to: SECTION_ROUTES_PATHS.configurations(SectionUtil.FUNKO),
        icon: PAGE_ICONS.CONFIGURATIONS,
      },
    ],
  },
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

export const APP_NAME = 'MyCollectionHub';
