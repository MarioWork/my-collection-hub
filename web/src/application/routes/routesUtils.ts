import { SectionUtil, type ManagedListUtil } from '@app-types/utility';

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

// Each section's list of entries is named after them, below the section: /funko/funkos, /media/titles, /lego/sets.
const SECTION_LIST_SEGMENTS: Record<SectionUtil, string> = {
  [SectionUtil.FUNKO]: 'funkos',
  [SectionUtil.STATUES]: 'statues',
  [SectionUtil.BOOKS]: 'books',
  [SectionUtil.MEDIA]: 'titles',
  [SectionUtil.LEGO]: 'sets',
};

// A section's entries: its list (one card per entry) and each entry's page, with the dialogs and actions below it.
function entryPaths(base: string) {
  const entry = (entryId?: string) => `${base}/${entryId ?? ':entryId'}`;

  return {
    BASE: base,
    detail: entry,
    edit: (entryId?: string) => `${entry(entryId)}/edit`,
    // One of its collection items, edited in place over the entry's page (the same sheet as on the collection page).
    editItem: (entryId?: string, collectionId?: string, itemId?: string) =>
      entryId && collectionId && itemId
        ? `${base}/${entryId}/collections/${collectionId}/items/${itemId}/edit`
        : `${base}/:entryId/collections/:collectionId/items/:itemId/edit`,
    delete: (entryId?: string) => `${entry(entryId)}/delete`,
    images: (entryId?: string) => `${entry(entryId)}/images`,
    membership: (entryId?: string) => `${entry(entryId)}/membership`,
    image: (entryId?: string, imageId?: string) =>
      entryId && imageId ? `${base}/${entryId}/images/${imageId}` : `${base}/:entryId/images/:imageId`,
  };
}

function collectionPaths(sectionPath: string) {
  const base = `${sectionPath}/collections`;
  const collection = (collectionId?: string) => `${base}/${collectionId ?? ':collectionId'}`;
  const item = (collectionId?: string, itemId?: string) =>
    collectionId && itemId ? `${base}/${collectionId}/items/${itemId}` : `${base}/:collectionId/items/:itemId`;

  return {
    BASE: base,
    ADD: 'add',
    detail: collection,
    // From the collection's own page: the dialog opens over it.
    edit: (collectionId?: string) => `${collection(collectionId)}/edit`,
    // From the list: the dialog opens over the list. The static "edit" segment outranks the detail page's
    // `:collectionId`, so this never lands on a collection's page.
    editInList: (collectionId?: string) => `${base}/edit/${collectionId ?? ':collectionId'}`,
    delete: (collectionId?: string) => `${collection(collectionId)}/delete`,
    setDefault: (collectionId?: string) => `${collection(collectionId)}/default`,
    // Action only: the Undo of a removed item.
    restoreItem: (collectionId?: string) => `${collection(collectionId)}/items/restore`,
    editItem: (collectionId?: string, itemId?: string) => `${item(collectionId, itemId)}/edit`,
    moveItem: (collectionId?: string, itemId?: string) => `${item(collectionId, itemId)}/move`,
    deleteItem: (collectionId?: string, itemId?: string) => `${item(collectionId, itemId)}/delete`,
  };
}

function tagPaths(sectionPath: string) {
  const base = `${sectionPath}/tags`;

  return {
    BASE: base,
    ADD: 'add',
    update: (tagId?: string) => `${base}/${tagId ?? ':tagId'}`,
  };
}

// The section's managed lists, one page. A list's path holds its create action (the New form and the pickers that
// create inline post there; a visit shows the page), `add` below it is the routed New form, and a value's path
// holds its rename and delete.
function configurationPaths(sectionPath: string) {
  const base = `${sectionPath}/configurations`;
  const list = (listKind?: ManagedListUtil) => `${base}/${listKind ?? ':listKind'}`;

  return {
    BASE: base,
    list,
    add: (listKind?: ManagedListUtil) => `${list(listKind)}/add`,
    value: (listKind?: ManagedListUtil, valueId?: string) => `${list(listKind)}/${valueId ?? ':valueId'}`,
  };
}

// Every path of one section, built from its segment: the routes (featureRoutes/sectionRoutes.tsx) register them and
// the section's pages link with them (useSectionPaths). A new section gets the same paths for free.
export function sectionRoutesPaths(section: SectionUtil) {
  const sectionPath = SECTION_SEGMENTS[section];

  return {
    // The section's own home: its totals, recent adds, search and Add.
    HOME: sectionPath,
    ADD: `${sectionPath}/add`,
    entries: entryPaths(`${sectionPath}/${SECTION_LIST_SEGMENTS[section]}`),
    // Addresses from before the one list per section: the catalogue (an entry's page below it too) and All items.
    // Both redirect to the list, query kept.
    retired: {
      CATALOGUE: `${sectionPath}/catalogue`,
      ITEMS: `${sectionPath}/items`,
    },
    collections: collectionPaths(sectionPath),
    tags: tagPaths(sectionPath),
    configurations: configurationPaths(sectionPath),
  };
}

export type SectionRoutesPaths = ReturnType<typeof sectionRoutesPaths>;

// The Funko section's paths, for the code that only ever means Funko (its list, its forms, the old
// addresses' redirects). Pages any section can show read their own section's paths with useSectionPaths instead.
export const FUNKO_SECTION_PATHS = sectionRoutesPaths(SectionUtil.FUNKO);

// The Funko list and each funko's page.
export const FUNKO_ROUTES_PATHS = FUNKO_SECTION_PATHS.entries;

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
