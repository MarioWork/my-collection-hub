import { SectionUtil } from '@app-types/utility';

// Every route path in one place. Route files, navigation and `navigate()` calls import these, never a literal.
export const BASE_ROUTES_PATHS = {
  ROOT: '/',
  HOME: '/home',
  SEARCH: '/search',
  SETTINGS: '/settings',
};

// Search params of the Search page: the query it opens with (the global Home's search box sends it).
export const SEARCH_PAGE_PARAMS = {
  QUERY: 'q',
} as const;

// Each section's pages live under its own segment: /funko, /funko/collections, /funko/configurations...
const SECTION_SEGMENTS: Record<SectionUtil, string> = {
  [SectionUtil.FUNKO]: '/funko',
  [SectionUtil.STATUES]: '/statues',
  [SectionUtil.BOOKS]: '/books',
  [SectionUtil.MEDIA]: '/media',
  [SectionUtil.LEGO]: '/lego',
};

export const SECTION_ROUTES_PATHS = {
  // The section's own home: its totals, recent adds, search and Add.
  home: (section: SectionUtil) => SECTION_SEGMENTS[section],
  // The section's managed lists (for Funko: categories and series).
  configurations: (section: SectionUtil) => `${SECTION_SEGMENTS[section]}/configurations`,
};

// Only Funko is built so far: the pages below are the Funko section's.
const FUNKO_SECTION_PATH = SECTION_ROUTES_PATHS.home(SectionUtil.FUNKO);
const FUNKO_CONFIGURATIONS_PATH = SECTION_ROUTES_PATHS.configurations(SectionUtil.FUNKO);

// The Funko catalogue and each funko's page.
const FUNKOS_PATH = `${FUNKO_SECTION_PATH}/catalogue`;

export const FUNKO_ROUTES_PATHS = {
  BASE: FUNKOS_PATH,
  detail: (funkoId?: string) => `${FUNKOS_PATH}/${funkoId ?? ':funkoId'}`,
  edit: (funkoId?: string) => `${FUNKOS_PATH}/${funkoId ?? ':funkoId'}/edit`,
  // One of its collection items, edited in place over the funko's page (the same sheet as on the collection page).
  editItem: (funkoId?: string, collectionId?: string, itemId?: string) =>
    funkoId && collectionId && itemId
      ? `${FUNKOS_PATH}/${funkoId}/collections/${collectionId}/items/${itemId}/edit`
      : `${FUNKOS_PATH}/:funkoId/collections/:collectionId/items/:itemId/edit`,
  delete: (funkoId?: string) => `${FUNKOS_PATH}/${funkoId ?? ':funkoId'}/delete`,
  images: (funkoId?: string) => `${FUNKOS_PATH}/${funkoId ?? ':funkoId'}/images`,
  membership: (funkoId?: string) => `${FUNKOS_PATH}/${funkoId ?? ':funkoId'}/membership`,
  image: (funkoId?: string, imageId?: string) =>
    funkoId && imageId ? `${FUNKOS_PATH}/${funkoId}/images/${imageId}` : `${FUNKOS_PATH}/:funkoId/images/:imageId`,
};

export const ADD_ROUTES_PATHS = {
  BASE: `${FUNKO_SECTION_PATH}/add`,
};

const COLLECTIONS_PATH = `${FUNKO_SECTION_PATH}/collections`;

export const COLLECTION_ROUTES_PATHS = {
  BASE: COLLECTIONS_PATH,
  ADD: 'add',
  detail: (collectionId?: string) => `${COLLECTIONS_PATH}/${collectionId ?? ':collectionId'}`,
  // From the collection's own page: the dialog opens over it.
  edit: (collectionId?: string) => `${COLLECTIONS_PATH}/${collectionId ?? ':collectionId'}/edit`,
  // From the list: the dialog opens over the list. The static "edit" segment outranks the detail page's
  // `:collectionId`, so this never lands on a collection's page.
  editInList: (collectionId?: string) => `${COLLECTIONS_PATH}/edit/${collectionId ?? ':collectionId'}`,
  delete: (collectionId?: string) => `${COLLECTIONS_PATH}/${collectionId ?? ':collectionId'}/delete`,
  setDefault: (collectionId?: string) => `${COLLECTIONS_PATH}/${collectionId ?? ':collectionId'}/default`,
  // Action only: the Undo of a removed item.
  restoreItem: (collectionId?: string) => `${COLLECTIONS_PATH}/${collectionId ?? ':collectionId'}/items/restore`,
  editItem: (collectionId?: string, itemId?: string) =>
    collectionId && itemId
      ? `${COLLECTIONS_PATH}/${collectionId}/items/${itemId}/edit`
      : `${COLLECTIONS_PATH}/:collectionId/items/:itemId/edit`,
  moveItem: (collectionId?: string, itemId?: string) =>
    collectionId && itemId
      ? `${COLLECTIONS_PATH}/${collectionId}/items/${itemId}/move`
      : `${COLLECTIONS_PATH}/:collectionId/items/:itemId/move`,
  deleteItem: (collectionId?: string, itemId?: string) =>
    collectionId && itemId
      ? `${COLLECTIONS_PATH}/${collectionId}/items/${itemId}/delete`
      : `${COLLECTIONS_PATH}/:collectionId/items/:itemId/delete`,
};

export const ITEM_ROUTES_PATHS = {
  BASE: `${FUNKO_SECTION_PATH}/items`,
};

// Categories and series are edited on the section's Configurations page. Their list paths only hold the create
// action (the New forms and the pickers that create inline post there); a visit shows the Configurations page.
const CATEGORIES_PATH = `${FUNKO_CONFIGURATIONS_PATH}/categories`;

export const CATEGORY_ROUTES_PATHS = {
  BASE: CATEGORIES_PATH,
  ADD: `${CATEGORIES_PATH}/add`,
  update: (categoryId?: string) => `${CATEGORIES_PATH}/${categoryId ?? ':categoryId'}`,
};

const SERIES_PATH = `${FUNKO_CONFIGURATIONS_PATH}/series`;

export const SERIES_ROUTES_PATHS = {
  BASE: SERIES_PATH,
  ADD: `${SERIES_PATH}/add`,
  update: (seriesId?: string) => `${SERIES_PATH}/${seriesId ?? ':seriesId'}`,
};

const TAGS_PATH = `${FUNKO_SECTION_PATH}/tags`;

export const TAG_ROUTES_PATHS = {
  BASE: TAGS_PATH,
  ADD: 'add',
  update: (tagId?: string) => `${TAGS_PATH}/${tagId ?? ':tagId'}`,
};

// Every stored image.
export const IMAGE_ROUTES_PATHS = {
  BASE: '/images',
};

// The addresses from before sections. Bookmarks and old links still work: each redirects to its Funko page,
// keeping the rest of the path and the query.
export const LEGACY_ROUTES_PATHS = {
  FUNKOS: '/funkos',
  ADD: '/add',
  COLLECTIONS: '/collections',
  ITEMS: '/items',
  CATEGORIES: '/categories',
  SERIES: '/series',
  TAGS: '/tags',
};

// Sign-in and first run render outside the app shell; the rest are action-only routes behind Settings → Security.
export const AUTH_ROUTES_PATHS = {
  LOGIN: '/login',
  SETUP: '/setup',
  SIGN_OUT: '/sign-out',
  SIGN_OUT_EVERYWHERE: '/sign-out-everywhere',
  PASSKEYS: '/settings/passkeys',
  PASSWORD: '/settings/password',
  passkey: (passkeyId?: string) => (passkeyId ? `/settings/passkeys/${passkeyId}` : '/settings/passkeys/:passkeyId'),
};

// Search params of the auth pages: where to go back to after signing in, and the first-run setup code.
export const AUTH_SEARCH_PARAMS = {
  REDIRECT_TO: 'redirectTo',
  CODE: 'code',
} as const;

// The app shell's route: its loader holds the signed-in user (useSignedInUser).
export const APP_SHELL_ROUTE_ID = 'app';

export const defaultRedirectRoute = BASE_ROUTES_PATHS.HOME;
