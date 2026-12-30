# MyCollectionHub — web

The React app: browse each section's list, open an entry with its images, add one with a plain form, keep
collections (Owned, Wishlist, ...) and tag items with the box they live in. Phone-first, with a proper desktop
layout (sidebar, wide grid, tables, ⌘K search).

## Stack

| Area     | Tool                                                                            |
| -------- | ------------------------------------------------------------------------------- |
| UI       | React 19 with the React Compiler, Tailwind CSS 4, shadcn/ui on Base UI          |
| Build    | Vite 8                                                                          |
| Routing  | React Router 8, data mode (loaders and actions)                                 |
| Data     | axios, one Fastify API (`../api`)                                               |
| Forms    | react-hook-form + yup (`useFormCompat` under the compiler)                      |
| Tables   | TanStack Table 9                                                                |
| Mocks    | MSW 3 (`msw/vite` plugin, `@msw/playwright` for E2E), in-memory store with seed |
| Tests    | Vitest 5 + Testing Library, Playwright for E2E                                  |
| Lint     | ESLint (flat, type-aware) + custom rules, Prettier                              |
| Packages | Yarn 4, release committed in `.yarn/releases`                                   |

## Getting started

```bash
corepack enable   # once per machine; Node 24 ships Corepack, it reads packageManager and runs the committed Yarn
yarn install
yarn dev          # http://localhost:5173/home, talks to the API on port 3000 (cd ../api && yarn dev)
```

Without the API, run against the browser mocks (the same seed the tests use):

```bash
yarn dev:mocks        # signed in as the mock user, Mario: what the tests see
yarn dev:signed-out   # the sign-in page
yarn dev:setup        # the first-run page (/setup?code=collection-first-run)
```

The mock store lives in the page: a reload starts again from the seed.

**Development mode banner.** Only in `yarn dev` (both modes), the sign-in page says "Development mode" and whether
it uses mock data or the real local API. It lives in `pages/Login/components/` under `import.meta.env.DEV`, so a
build drops it; `scripts/checkProductionBundle.ts` runs after every `yarn build` and fails it if `dist/` still holds
the banner.

The dev server proxies `/api` (prefix stripped) and `/uploads` to `http://localhost:3000`, the same shape Caddy
gives the app in production, so `VITE_BASE_API_URL` is always `/api`.

Node version: see `.node-version` (fnm reads it).

## Scripts

| Script               | Does                                                                  |
| -------------------- | --------------------------------------------------------------------- |
| `yarn dev`           | Starts the dev server                                                 |
| `yarn build`         | Type-checks, builds, checks `dist/` (see below)                       |
| `yarn build:demo`    | The public demo: mock data in the browser, a demo banner, `404.html`  |
| `yarn dev:big`       | Mock mode with 300 extra generated entries in every section           |
| `yarn dev:mocks`     | Mock mode, signed in (`dev:signed-out`, `dev:setup`: see above)       |
| `yarn preview`       | Serves the built app                                                  |
| `yarn lint`          | Runs ESLint and the Prettier check                                    |
| `yarn format`        | Formats every file with Prettier                                      |
| `yarn test`          | Runs the unit and component tests once                                |
| `yarn test:watch`    | Runs them in watch mode                                               |
| `yarn test:coverage` | Runs them with a coverage report                                      |
| `yarn test-e2e`      | Type-checks `e2e/`, then runs Playwright against the mocked app       |
| `yarn icons`         | Regenerates the PWA icons in `public/icons/` from the SVG             |
| `yarn wasm:copy`     | Copies the barcode reader's `.wasm` into `public/wasm/` (git-ignored) |

## Environment

Set in `.env` (all modes) and `.env.development` (dev only). Values are read at build time.

| Variable                  | Meaning                                                              |
| ------------------------- | -------------------------------------------------------------------- |
| `VITE_PROJECT_PATH`       | Base path the app is served from (`/` by default)                    |
| `VITE_BASE_API_URL`       | Base URL for every API call: `/api`, same origin, proxied by Caddy   |
| `VITE_USE_MOCKS`          | `true` starts MSW in the browser (off by default; on for mock mode)  |
| `VITE_PLAYWRIGHT`         | `true` under Playwright, which brings its own mocks                  |
| `VITE_DEMO`               | `true` in the demo build: shows the "changes are not saved" banner   |
| `VITE_MOCK_EXTRA_ENTRIES` | Mock mode only: generated entries added to every section (`dev:big`) |
| `VITE_MOCK_AUTH_STATE`    | Mock mode only: start `signedOut` or `setup` instead of signed in    |

**Demo on GitHub Pages** (https://mariowork.github.io/my-collection-hub/). `.github/workflows/pages.yml` builds `yarn build:demo` with
`VITE_PROJECT_PATH=/<repo>/` and publishes `dist/`. It runs by hand only (Actions tab), once the repo's Pages
source is set to "GitHub Actions". `404.html` is a copy of `index.html`, so a deep link or a refresh still opens
the app.

## Folder structure

```
src/
  application/
    layout/               AppShell (bottom nav + FAB on phones, sidebar on desktop), ⌘K palette, theme
    routes/               route table, path constants (routesUtils.ts), one file per feature
  common/
    api/services/         one folder per API service (+ yup schemas + wire-name tests)
    components/           shared components; components/ui/ is vendored shadcn (do not hand-edit)
    hookUtils/            shared hooks (useListParams, useFormCompat, useActionToast, useEntryLayout, ...)
    utils/                shared helpers and yup rules
  mocks/                  MSW handlers and an in-memory store that mirrors the API seed
  pages/                  one folder per page, with its loader, actions and routed dialogs/sheets
  types/
    models/               API models (`*ApiModel`)
    utility/              shared types and value sets (`*Util`)
e2e/                      Playwright config, fixtures, page objects, tests
public/                   manifest, icons
scripts/                  icon generation, production bundle check
```

Aliases: `@api`, `@services`, `@application`, `@app-types`, `@utils`, `@pages`, `@components`, `@hooks`, `@mocks`, `@test-utils`.

## Pages

The app is split into six sections (`docs/adr/0004-fixed-sections.md`): Funko, Statues, Media, Games, Lego and Books,
all live and built from the same shared pieces. `LIVE_SECTIONS` in `common/utils/sectionUtils.ts` is the one list of
live sections: the routes, the navigation, the Home cards, the global search and the recent adds are all built from it.

- **Paths.** `sectionRoutesPaths(section)` (`application/routes/routesUtils.ts`) builds every path of a section from its
  segment (`/funko/...`). Pages any section can show (collections, items, tags, Configurations) link with
  `useSectionPaths()`; code that only means Funko uses `FUNKO_SECTION_PATHS`.
- **Routes.** `sectionRoutes(section)` (`featureRoutes/sectionRoutes.tsx`) mounts the section's own pages
  (`SECTION_OWN_ROUTES`) plus the shared ones. Its middleware puts the section in the router context, and every loader
  and action below passes `context.get(sectionContext)` to the API by name; its handle gives components `useSection()`.
- **Configurations.** One page and one pair of actions for every managed list, keyed by `:listKind`
  (`ManagedListUtil`). A section's lists are `SECTION_MANAGED_LISTS`; each list's API calls are in
  `common/api/managedLists.ts` and its copy in `pages/Configurations/configurationsUtils.ts`.
- **Making a section live:** add it to `LIVE_SECTIONS`, give it `SECTION_OWN_ROUTES`, `SECTION_MANAGED_LISTS`, a
  reader in `NEWEST_PAGE_READERS` (`common/api/recentEntries.ts`), a card in `RECENT_ENTRY_CARDS`
  (`components/RecentEntries`) and its words in `SECTION_HOME_WORDS` (`pages/SectionHome`). The compiler asks for each.

### Adding a section

Statues was the first section built from the shared entry pieces; Books, Media, Games and Lego follow the same steps (do
the API side first, `api/README.md` "Adding a section"). Copy the Statues files and rename; only what is the section's
own changes.

1. **Types and service.** `types/models/<entry>ApiModel.type.ts` + `<entry>DetailApiModel.type.ts` (exported from
   the barrel), `common/api/services/<entry>Service/` (`get<Plural>`, `get<Entry>`, `add`, `update`, `delete` with
   `force`; `*ApiSortingFields` RELEVANCE / NAME / CREATION_DATE / CATEGORY, `*ApiSearchFields` q, the shared
   `categoryId` / `collectionId` / `tagId` / `hasTags` / `hasImages` + its filters) with its `.type.ts` (yup:
   only the name required) and a wire-name test. A new managed list goes in `ManagedValueApiLists`
   (`managedValueService`), `ManagedListUtil` and `PAGE_ICONS`. A fixed value set (Media's type and format) is a
   `*Util` type with its labels in `types/utility/`, mirroring the API's list; its options for the form and the list's
   filter come from `fixedSetOptions` (`@utils/fixedSetUtils`).
2. **Section wiring** (the compiler asks for each once the section is in `LIVE_SECTIONS`): `SECTION_OWN_ROUTES`
   (`featureRoutes/<entry>Routes.tsx`, copy `statueRoutes.tsx`: Add, the list,
   detail with its Edit and item sheet, then the delete, membership, images and image actions from the detail page's
   own `<entry>DetailActions.ts`), `SECTION_MANAGED_LISTS`, `NEWEST_PAGE_READERS` (`common/api/recentEntries.ts`) plus
   its item in `RecentEntryItemsUtil` (`types/utility/recentEntryUtil.type.ts`), its card in `RECENT_ENTRY_CARDS`
   (`common/components/RecentEntries`) and its words in `SECTION_HOME_WORDS` (`pages/SectionHome/sectionHomeUtils.ts`), `MANAGED_LIST_APIS` (`common/api/managedLists.ts`) and
   `MANAGED_LIST_COPY` / `SECTION_COPY_OVERRIDES` (`pages/Configurations/configurationsUtils.ts`; categories reworded
   for the section; a new list also gets its `exportKind` / `entryExportScope`, an `ExportListKindUtil` and an
   `ExportScopeUtil` value).
3. **Pages** (`pages/<Entry>List`, `<Entry>Add`, `<Entry>Detail` with `components/<Entry>Edit`; when the entry word
   is too plain for a name, the pages take the section's and the code the entry's: `MediaList`, `MediaTitleApiModel`): the list reads its
   URL state with `read<Entry>ListState` (its sort through `readEntryListSort`: best match while searching) and
   `useEntryListParams(<ENTRY>_FILTER_FIELDS)`, keeps its own dropdowns and the shared `EntryPresenceFilters` (tag
   with "No tags", images) in the shared `FilterPanel` drawer, offers `BEST_MATCH_SORT_FIELD` and
   `categorySortField(...)` through `sortFieldsForQuery` (`@utils/entryListUtils`), and draws `EntryCard`s
   with `ListPagination`; the form is a `<Entry>FormFields` component (`TextField` + one `OptionalSelectField` per
   managed list or fixed value set); Add is `EntryAddForm` + `useEntryAdd` (the shared `CollectionChecklist`: at least
   one collection, the default ticked) and its action validates `{ ...entry, collectionIds }` against the service's
   `Create<Entry>Schema` and answers through `openCreatedEntry` (`@utils/entryRouteActions`): the API saves the entry
   and its first copies in one go. The detail page is `BackLink`, `EntryGallery`, its summary,
   `EntryCollectionToggles`, `EntryExportMenu` (its Export button), `EntryMemberships`, `EntryDeleteDialog` (opened by `useEntryDeleteDialog`: from Delete, or
   when a toggle or a collection row would take away the last copy), and Edit holds `EntryImageManager` (`useEntryEdit` + `saveWithNewImages`: one Save sends the fields and the new images). Its loader
   reads the entry's copies with `getEntryItems` (one read per collection it is in). Its `<entry>DetailActions.ts` holds thin `membershipAction`, `imagesAction` and
   `imageAction` (copy the statue ones): each validates (`MembershipSchema`, `UploadImagesSchema`,
   `ReorderImagesSchema`, `RotateImageSchema`), then calls `@utils/entryMembershipUtils` or `entryImageService`.
4. **Its entries' details** (a copy's and a search hit's): the section's `details` in `EntryDetailsBySection`
   (`types/models/entryDetailsApiModel.type.ts`), its card line in `ENTRY_DETAILS_FACTS` (`@utils/entryDetailsUtils`,
   shown by the collection grid, rows and table and under each search hit) and its reader in the mock's
   `ENTRY_DETAILS_READERS` (`mocks/mockResponses.ts`).
   **For free**: items in collections (`item.entry`), the section's home
   (`SectionHome`, the index route of every section), the Home card and stats, the global search (a `SectionGroup`
   with "All … matching" into the section's list search), Tags, Collections, the image list. The `/suggest` mock
   needs its list's filters in `SECTION_SEARCHES`.
5. **Mocks**: rows in `mockStore.type.ts` / `mockStore` (a seed file like `mockStatuesSeed.ts`, mirroring the API
   seed), the section's rows in `entryRows()` (`mocks/mockEntries.ts`, one id space for every entry), its handlers
   (`mocks/handlers/<entry>/`, copy `statue/`; the list's filters live in `<entry>SearchUtils.ts` on top of
   `filterEntries` from `mocks/mockEntryFilters.ts`, so the `/suggest` mock reuses them; the list handler orders the shared sorts with `orderBySharedSort`; a sort on a details column orders with `orderWithEmptyLast` from `mocks/mockListUtils.ts`, empty values last, like Media's year and Lego's set number), a new list in `MOCK_MANAGED_LISTS` (with the ids its entries point at), its block in the full-backup mock and its entries in `ENTRY_READERS` / `SECTION_FIELDS`
   (`mocks/handlers/export/entriesExportMockUtils.ts`, the API's columns). Its create
   handler checks `collectionIds` and files the first copies (`newEntryCollections` / `addFirstCopies`,
   `mocks/mockCopies.ts`), and every seeded entry gets at least one item (`mockSeed.test.ts` checks it). A section whose entries use series also counts them in `toSeriesModel` and the
   series delete handler (Books).
6. **Tests**: page tests (list, add, detail + edit, delete), a Configurations block for its lists (the refused delete
   included), the Home and sidebar tests' live-section lists (`Home.test.tsx`, `AppSidebar.test.tsx`,
   `home.e2e.test.ts`), the section-order lists (`testUtils/sectionsOnScreen.ts`, the Settings Sections card tests,
   `sectionPreferenceUtils.test.ts`, `sectionPreferences.e2e.test.ts`, and any `saveShownSections` call that lists
   every section), and an e2e file (`e2e/tests/<section>.e2e.test.ts` on the shared `SectionPage` page object).
7. **Adding a brand-new section** (one the app did not have at all, as Games was in issue #128): first give the
   app the section itself, then do steps 1 to 6:
   - its value in `SectionUtil` (mirroring the API's `SECTIONS`) and in `LIVE_SECTIONS`, in its place in the default
     order (new sections also appear in Settings' Sections card, shown at the end for anyone with a saved order);
   - its words in `SECTION_LABELS`, `SECTION_ENTRY_LABELS`, `SECTION_ENTRY_NOUNS` and `SECTION_CATEGORY_NOUNS`
     (`@utils/sectionUtils`), its segment and list name in `routesUtils.ts`, its icon in `navigationUtils.ts`, its
     layouts in `layoutUtils.ts` and its conditions in `SECTION_ITEM_CONDITIONS` (a new value in `ItemConditionUtil`);
   - in the mocks, its place in `SEED_SECTION_ORDER` (`mockStoreUtils.ts`, the API seed's order) and in
     `OTHER_SECTIONS` (`mockSeed.ts`, the order the API's migrations inserted its Owned and Wishlist).

   The compiler then asks for every `Record<SectionUtil, ...>` that misses it.

There is no catalogue (ADR 0005 in `docs/adr/`): an entry exists only while it has a copy in a collection of its
section. Each section has one list, named after its entries (Funkos, Statues, Titles, Games, Sets, Books; never
"catalogue", and not "items": an item is a copy), at `/<section>/<entries>`. Taking away an entry's last copy asks "This
is the last copy of <name>. Delete <name> and its images?" (`EntryDeleteDialog`): the entry page knows its copies and
also hears the API's 409 (`useLastCopyRefusal`), a stale page included; a collection's page reads the API's 409
`LAST_COPY` (`isLastCopyFailure`, `@utils/lastCopyUtils`) and stays. Deleting a collection that holds some entries' last
copy asks again before deleting them with it (`force`). Owned and Wishlist are built into every section and never
deleted (the collection's `isBuiltIn`; the API answers 409 `BUILT_IN_COLLECTION`): their Delete is disabled, with the
reason.

| Path                                                   | What                                                                                                                                                                                                       |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/home`                                                | The overview: a card per live section (count in its collections, value of its default collection), recent adds, a search across every section (opens `/search`). No Add                                    |
| `/funko`                                               | The Funko section's home: its stats, a funko search, recent funkos, its collections, by category, Add funko. Every section has the same home (`SectionHome`)                                               |
| `/funko/funkos`, `/funko/funkos/:id`                   | The funkos: grid or table, search + filters (collection, tag...) + sort, detail with gallery, Export and the ⋯ menu                                                                                        |
| `/funko/add`                                           | Add page: images, details, its collections (at least one) and one set of copy details for all of them, saved in one create                                                                                 |
| `/funko/configurations`                                | Preferences (new entries go into, layouts); managed lists (`/funko/configurations/:listKind`): categories and series, with Export                                                                          |
| `/statues`                                             | The Statues section's home: the same parts for its statues (stats, search, recent, collections, by category, Add statue)                                                                                   |
| `/statues/statues`, `/statues/statues/:id`             | Statues: search, filters (category, collection, maker, scale, and the shared tag / images), the shared sorts, pages; detail with images, collections, Edit, Export, Delete                                 |
| `/statues/add`                                         | Add a statue: name (required), category, maker, scale, its collections; saving opens its page                                                                                                              |
| `/statues/configurations`                              | Preferences (new entries go into, layouts); categories, makers and scales, each with Export (a value in use cannot be deleted)                                                                             |
| `/media`                                               | The Media section's home (titles: films, series, music): the same parts, Add title                                                                                                                         |
| `/media/titles`, `/media/titles/:id`                   | Titles: search, filters (category, collection, type, format, and the shared ones), the shared sorts and year, pages; detail with images, collections, Edit, Export, Delete                                 |
| `/media/add`                                           | Add a title: name (required), category, type, format, year, its collections; saving opens its page                                                                                                         |
| `/media/configurations`                                | Preferences (new entries go into, layouts); categories, with Export (a value in use cannot be deleted)                                                                                                     |
| `/games`                                               | The Games section's home: the same parts, by genre, Add game                                                                                                                                               |
| `/games/games`, `/games/games/:id`                     | Games: search, filters (genre, collection, platform, format, and the shared ones), the shared sorts (genre for category) and year, pages; detail with images, collections, Edit, Export, Delete            |
| `/games/add`                                           | Add a game: name (required), genre, platform, format (disc, cartridge, digital code), year, its collections; saving opens its page                                                                         |
| `/games/configurations`                                | Preferences (new entries go into, layouts); genres and platforms, each with Export (a value in use cannot be deleted)                                                                                      |
| `/lego`                                                | The Lego section's home: the same parts, by theme, Add set                                                                                                                                                 |
| `/lego/sets`, `/lego/sets/:id`                         | Lego sets: search, filters (theme, collection, and the shared ones), the shared sorts (theme for category), set number, year, pages; detail with images, collections, Edit, Export, Delete                 |
| `/lego/add`                                            | Add a set: name (required), theme, set number (refused, with a link, when another set has it), pieces, year, its collections                                                                               |
| `/lego/configurations`                                 | Preferences (new entries go into, layouts); its one managed list: themes (with Export; a theme in use cannot be deleted)                                                                                   |
| `/books`                                               | The Books section's home: the same parts, Add book                                                                                                                                                         |
| `/books/books`, `/books/books/:id`                     | Books: search (ISBN too), filters (category, collection, author, series, format, and the shared ones), the shared sorts, pages; detail with Edit, Export, Delete                                           |
| `/books/add`                                           | Add a book: name (required), category, author, series, volume, format, ISBN (unique), its collections                                                                                                      |
| `/books/configurations`                                | Preferences (new entries go into, layouts); categories, authors and series, each with Export (a value in use cannot be deleted)                                                                            |
| `/<section>/collections`, `/<section>/collections/:id` | Every section's collections and their items (table on desktop, cards on phones): `/funko/collections`, `/lego/collections`...                                                                              |
| `/<section>/tags`                                      | Every section's tags (storage boxes)                                                                                                                                                                       |
| `/search`                                              | Every section at once, each found by its own fields and grouped per section; the phone's search tab; on desktop ⌘K / Ctrl+K                                                                                |
| `/settings`                                            | Theme, sidebar, sections, Security, exports (the Images page remembers its own view, issue #134)                                                                                                           |
| `/images`                                              | Every stored image, loose files included, and when it was uploaded; each titled with its entry's code ("Spider-Man #03", "Titanic · Set 10294-1", "Dune · ISBN ..."); filters by section and by being used |
| `/settings` → Security                                 | Passkeys (add, remove), sign out, sign out everywhere                                                                                                                                                      |
| `/login`                                               | Sign in with a passkey (outside the app shell); `?redirectTo=` returns                                                                                                                                     |
| `/setup?code=...`                                      | First run: your name and the first passkey, from the link in the log                                                                                                                                       |

## How data flows

1. **Service** (`common/api/services/<name>Service/`) calls the API with axios. A read returns the data and throws
   on failure; a write goes through `axiosActions` and returns `{ success, data?, error? }`, never throwing.
2. **Loader** (`pages/<Page>/<page>Loader.ts`) reads the URL and calls the services before the page renders.
3. **Page** reads the loader's data with `useLoaderData()`. List state (search, filters, sort, page) lives in the URL
   through `useListParams`.
4. **Every write is a route action** submitted with `useFetcher`: forms, deletes, toggles, uploads. The action
   validates against the service's yup schema, then the router reloads the loaders. Safe writes end in a toast with
   Undo (`useActionToast`); errors show inline next to the form.
5. **Routed dialogs and sheets** (edit an entry, add/edit item, add/edit collection) are child routes with their own
   loader and action; closing navigates back.

In the Funko section, every funko has a series (issue #40), like its category. The Add and Edit forms
require it (`funkoSeriesIdSchema`, the message under the Series field through `aria-describedby` and
`aria-invalid`), the actions refuse a payload without one, and the mock handlers answer 400 like the API. A category
or series with funkos cannot be deleted: the button is disabled with the reason, and if one slips
through anyway, the API and mocks answer 409 in words ("Funkos still use this category. Move them to another
category first"), which the row shows inline. The funko list has no "No series" filter.

A funko may have a barcode (issue #132): the form's Barcode field takes it typed, or from the camera button beside it
(`BarcodeScanner`, the `barcode-detector` ponyfill with zxing's WebAssembly reader, served from the app's own
`public/wasm/`; `yarn dev` and `yarn build` copy it there first, the build fails without it, and the Caddyfile's CSP
allows `'wasm-unsafe-eval'` for it). It reads the middle of the frame
first, then all of it, and zooms in 2× where the camera can: phones do not focus up close. The camera needs https. The code only fills the field; nothing is looked up.

## Signing in

The one user, with a passkey (`@simplewebauthn/browser`) or a username and password; the API keeps the session in an
HttpOnly cookie the app never sees.

- **Gate.** The app shell's loader (`AppShell/appShellLoader.ts`) asks `GET /auth/status` once, when the shell
  mounts: `setup` → `/setup`, `signedOut` → `/login?redirectTo=<where you were>`, `signedIn` → the app, with the
  user's name and username for `useSignedInUser()`. Its `shouldRevalidate` is off (no status call per navigation),
  except after saving a password, which sets the username.
- **Lost session.** The root route's `authMiddleware` lets every loader and action run, then turns any 401
  `UNAUTHORIZED` (a thrown read or an action's envelope) into a redirect to the login page, remembering the page.
  `redirectTo` is checked (`safeRedirectPath`): only a path inside the app.
- **Ceremonies run in route actions.** A click submits to an action through `useFetcher`; the action gets the
  options from the API, runs the browser prompt (`@utils/passkeyUtils`) and sends the result back, then redirects.
  A closed prompt comes back as a `PASSKEY_CANCELLED` failure with friendly copy, never the raw error.
- **Password.** The login page has a username + password form next to the passkey button; both submit to the one
  login action with an `intent`. The fields carry `autocomplete` (`username`, `current-password`, `new-password` in
  Settings) so password managers fill them, and paste works. _Settings → Security → Password_ sets or changes it;
  15+ characters is checked here, the common-password list only by the API (shown on the field).
- **Confirm it's you.** Adding or removing a passkey or saving a password needs a recent sign-in (10 minutes). On a 403
  `REAUTH_REQUIRED` the dialog switches to "Confirm it's you" (`useConfirmIdentityStep`): "Confirm with passkey"
  always, and for a user with a password (a username) a "Your current password" field and "Confirm with password"
  next to it (`ConfirmPasswordField`, `ConfirmIdentityButtons`). The dialog submits again with `reauth` (the method,
  and the password typed), and the action confirms first (a passkey sign-in, or `POST /auth/recent-sign-in`), then
  retries (`withRecentSignIn` in `@api/recentSignIn`). A wrong password shows on its field.
- **Mocks.** `mockStore.auth` starts signed in as Mario with two passkeys; `setMockAuthState()` (tests) or
  `VITE_MOCK_AUTH_STATE` (dev) starts signed out or before setup. Without a session every mocked route answers 401,
  like the API. The mocks accept any well-formed ceremony response; the first-run code is `collection-first-run`. Mario
  has no password until one is set (the mock store keeps it as typed); `isSignInRecent = false` makes the next
  passkey or password change ask "confirm it's you", and confirming with the password checks that copy.
  `renderRoutes` (`@test-utils`) wraps the pages in a stand-in shell route that holds the mock user (`shellRoute()`
  for a table that needs it placed by hand). An item write naming a tag that is not in the store answers 404, like
  the API.
- **E2E.** `auth.e2e.test.ts` runs the real ceremonies against Chrome's virtual authenticator (the
  `virtualAuthenticator` fixture): first run, sign out, sign back in.

## Images

- Images are resized on the device to a 2000 px long edge before upload; the API makes the three WebP sizes.
- The image picker (`ImagePicker`) takes files from the library, or from its in-app camera (issue #136): _Use camera_
  opens `CameraDialog` on every device. Take image shows the shot over the live camera, then Retake or Use image; a
  used image joins the pending images and the camera stays open for the next, until Done or the batch is full.
  `useCamera` asks for the largest frame the camera gives and reads it as a JPEG. It needs https, like the barcode
  scanner; the Caddyfile's `Permissions-Policy` allows the camera for the site only.

## Deployment

`Dockerfile` builds the app and serves `dist/` with Caddy (`Caddyfile`): plain HTTP on port 80 behind the home
server's own HTTPS Caddy, `/api/*` and `/uploads/*` proxied to the `api` container. The root `compose.yaml` wires it up.

## Conventions enforced by the compiler and the linter

- `tsconfig.app.json` carries Vite's template flags: `erasableSyntaxOnly` (no `enum`, use `as const` value sets), `verbatimModuleSyntax` (`import type` for types), `noUncheckedSideEffectImports`.
- The React Compiler memoizes components; manual `useMemo` / `useCallback` are escape hatches and the `react-hooks` compiler rules lint them. react-hook-form goes through `useFormCompat` (`'use no memo'`).
- Route paths come from `routesUtils.ts`. A literal path in `navigate()`, `to` or `href` is an error.
- Colours are semantic tokens only (`bg-background`, `text-muted-foreground`, `bg-primary`): the palette lives in
  `src/index.css`. No `dark:` colour overrides, no raw hex in components.
- Every clickable control gets the hand cursor and a hover colour from one rule in `src/index.css` (base layer; an
  unlayered one for the vendored menu, select and combobox items, which set `cursor-default`). A control's own
  `cursor-*`, `bg-*` or `hover:bg-*` utility still wins, so give a new control its own hover look only when the
  muted background does not suit it.
- `src/common/components/ui/**` is vendored shadcn code (kebab-case files, several exports per file) and is the one
  folder exempt from the naming rules. Wrap it; do not restyle it in place.
- A file in `src/types/` that only exports types must end in `.type.ts`.
- E2E tests interact through page objects in `e2e/pages/`, never directly, and never use `waitForTimeout`.
- No snapshot tests.
