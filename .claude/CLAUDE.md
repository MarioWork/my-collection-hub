# MyCollectionHub

A self-hosted collection tracker for one person, with six sections (Funko, Statues, Books, Media, Games, Lego), run
with Docker Compose on a LAN-only home server. One user signs in with a passkey or a username and password.
The global React/Node conventions apply; this file holds only what is specific to this repo.

## Layout

- `api/` — Fastify 5 + zod 4 + Prisma 7 on PostgreSQL 18, built from `node-fastify-template`. Follow the
  `node-ts-core` and `node-ts-api` skills (§6 is Prisma). Endpoints and env are documented in `api/README.md`.
- `web/` — React 19 + Vite 8 + Tailwind 4 + shadcn/ui (Base UI) app from `react-project-template`. Follow the
  always-on React core and the `react-ts-*`, `ts-api-services` and `shadcn` skills. Pages, flows and scripts are in
  `web/README.md`.
- `compose.yaml` — the deployment, behind the home server's own Caddy (repo `my-home-server`: DuckDNS wildcard
  certificate, LAN and Tailscale only), which joins `my-collection-hub_default` and proxies the app address to the
  web container's port 80. No ports are published. The `web/` Caddy serves plain HTTP and proxies `/api` and
  `/uploads` to the api; api, migrate and `db` (postgres:18) sit on an `internal` network. All runtime data lives
  in `./data` (`postgres/`, `uploads/`, `secrets/`): the one-shot `init` service makes the db password
  (`secrets/postgres-password`) and the uploads folder on the first start; the api reads it through
  `DATABASE_PASSWORD_FILE`. No `.env` to prepare.
  Internal names are MyCollectionHub's (issue #98): compose project and containers `my-collection-hub-*`, db role and
  name `collectionhub` (`collectionhub_dev` locally, tests `collectionhub_test_*`), browser keys `collectionhub.*`,
  the app address `https://collection-hub.v-home-server.duckdns.org`; "funko" names are for the Funko section's own code.
- No installs or users yet (issue #120): no backwards-compat code. No storage-key moves, no redirects from old
  addresses, no fallbacks for old names or data; rename freely.
- UI decisions to keep: image-first grid, a plain form to add (a funko's barcode is typed or read by the camera
  button beside its field, issue #132; it only fills the field, nothing is looked up), filters as a drawer, toast +
  Undo for undoable writes. Each section has one list of its entries, named after them (Funkos, Statues, Titles,
  Sets, Books; never "catalogue", never "items"), one card per entry with a collection filter; a collection's grid
  keeps the item card with the copy's facts. There is no list of copies across collections.

## Vocabulary

The domain words (section, entry, item, collection, tag, then category, series, managed list, image and each
section's own: funko, statue, book, title, set...) are defined in `docs/GLOSSARY.md`. Use them as written there, in
code and in chat: an entry is a thing of any section, an item is a copy of it in a collection; never "catalogue",
never "photo". "Variant" means a funko version (chase, glow), never an image size.

## Product rules

- No external lookups at runtime, of any kind (Funko, ISBN, Lego sets, film or game databases). Entry is
  manual; images are the user's own. Do not propose them.
- Images (of any section's entry) are stored on disk under `data/uploads/entries/<entry id>/`: the user uploads
  one image, the server makes three WebP sizes (2000 / 1200 / 480 px) plus a blur placeholder.
  Keep them sharp; never shrink below these sizes.
- Search: each section's list takes `?q=` (every field it shows; named params narrow one field, as on
  `GET /funkos`), and `GET /suggest` runs each requested section's own list search (one `entries` array, each
  with its `section` and details) plus categories, series, collections and tags. No separate `/search` endpoint.
- One user (`docs/adr/0003-single-user.md`): the entries, collections, items and tags are the app's, with no owner
  column and no ownership checks. No roles, read-only users, submissions, review, merge, notifications, admin-made
  users or temporary passwords; do not bring them back without asking. The `users` table exists only so passkeys and
  sessions have something to point at; setup refuses once a user can sign in.
- Every section's `DELETE` (`/funkos/:id`, `/statues/:id`...) goes through `deleteEntry`
  (`modules/entries/entries.service.ts`): 409 `IN_COLLECTIONS` (naming the collections) while the entry is in one;
  `?force=true` removes it from them first. Every entry is in a collection (below), so the web always confirms and
  deletes with `force=true`.
- No catalogue (`docs/adr/0005-no-catalogue.md`): an entry exists only while it has at least one item. Every
  section's create takes `collectionIds` (one or more of its section's collections), optional `copies` (the facts
  and tags of each first copy, as on `POST /collections/:id/items`), and goes through
  `addWithFirstCopies` (entries service), writing the entry, its details and its items in one `entry.create`
  (`firstCopiesCreate`). Removing an entry's last item answers 409 `LAST_COPY` with `entryIds` and `entries`
  (`{ id, name }`); the web offers to delete the entry instead. Moving a copy is always allowed. The rule lives once, never per section: the messages
  in `modules/entries/entries.service.ts`, the database side in `lib/entryCopies.ts` (`onlyCopyInWhere`, and
  `lockEntries`, which every removal takes inside its transaction so two removals of the last two copies cannot
  both pass). The database itself does not enforce it, so test fixtures may still make an entry with no item.
- Deleting a tag only removes the label from items. Every section's Owned and Wishlist (`is_built_in`) are part of
  the app and can never be deleted: 409 `BUILT_IN_COLLECTION`, checked first (renaming them is allowed). Deleting
  another collection removes its items; when it holds some entries' last copies it answers 409 `LAST_COPY`, and
  `?force=true` deletes those entries (and their images) too.
- Six fixed sections, defined in code (`docs/adr/0004-fixed-sections.md`): `FUNKO`, `STATUES`, `BOOKS`, `MEDIA`,
  `GAMES`, `LEGO` (the `section` enum; `api/src/lib/sections.ts`, `web/src/types/utility/sectionUtil.type.ts`).
  Collections, categories, series and tags each belong to one; their list and create endpoints (and `/stats`,
  `/suggest`, the per-section exports) require `section`: without it, 400 `Name a section: ...`
  (`SECTION_REQUIRED_MESSAGE`), never a Funko default. An item only goes in a collection of its entry's section, a tag
  only on an item of the same section; a funko's category and series are Funko ones. The section never changes after
  create.
- Every section's "Owned" (its default) and "Wishlist" are reference data inserted by the migrations, not the seed
  or app code, marked `is_built_in`. Names are unique per section; one default per section (a partial index). The tests' `resetTestDb()`
  puts all ten back after truncating.
  `yarn auth:reset` keeps the user row; the next setup gives it a new passkey.
- Sign-in is a passkey or a username + password (`docs/adr/0002-passwords-next-to-passkeys.md`, `api/README.md`
  "Sign-in"). Passwords: 15+ characters, the built-in list `api/assets/common-passwords.txt` refused, argon2id via
  Node's `crypto.argon2` (`api/src/lib/passwordHash.ts`), rate limited, never a lockout. Every API
  route and `/uploads` file needs a session unless it sets `config: { isPublic: true }`; keep that list tiny, and
  add new public routes to `PUBLIC_ROUTES` in `auth.route.test.ts`. Sessions are server-side rows (SHA-256 of an
  HttpOnly cookie token), never JWTs or localStorage. No TOTP, email or "auth off" switch, not even in dev.
- A recent sign-in (10 minutes, `assertRecentSignIn`) guards passkey and password changes. "Confirm it's you"
  renews it with a passkey (`POST /auth/login/verify`) or the user's password (`POST /auth/recent-sign-in`, no
  username); both replace the session. Web side: `withRecentSignIn` + `useConfirmIdentityStep`, the password option
  only once the user has a username. The word is "recent sign-in" (`docs/GLOSSARY.md`).
- Deliberate exceptions to the Node skills for auth (decided 2026-10-23): the check is a global `onRequest` hook in
  `auth.plugin.ts` with server-side cookie sessions, not `@fastify/jwt` + `preHandler: [app.authenticate]`
  (node-ts-api §9); random 256-bit tokens (session, setup code) are stored as plain SHA-256, not argon2 (they can't
  be brute-forced and must be looked up by hash); the WebAuthn routes keep the spec's two steps in their URLs
  (`/auth/login/options` + `/auth/login/verify`) instead of noun-only URLs.
- Also kept as they are (decided 2026-10-23): `POST /auth/logout`, `POST /auth/logout-everywhere` and
  `GET /suggest` keep their verb URLs.
- Passkeys are bound to the host name in `APP_ORIGIN` (`x-app-address` in `compose.yaml`): never an IP address, and
  changing it orphans every passkey (`yarn auth:reset` then makes new ones).
- A funko is an entry (issue #59): a `FUNKO` row in `entries` (section, name, category) plus its `funko_details` row
  (number, type, series, chase, exclusive), same id. Images (`entry_images`) and items point at the entry;
  upload folders are `uploads/entries/<id>/`. The funko list reads funkos through `FUNKO_ROWS` (`lib/sqlFragments.ts`); the item list joins `entries`
  with LEFT JOINs on `funko_details` and `book_details` (the two sections with a series), so it holds every
  section's items; the `NUMBER` sort is Funko's only (400 elsewhere).
- A new section is built from the shared entry pieces (issue #61, Statues first; checklists in `api/README.md` and
  `web/README.md`, "Adding a section"): images at `/entries/:id/images`, items by `entryId` (each item answers an
  `entry` summary plus its section's `details`, tagged with `section`), `deleteEntry` / `getEntryExtras` in `modules/entries/entries.service.ts`,
  list filters in `lib/entryFilters.ts`, managed lists in `modules/managedLists/` (409 in words on a used value).
  `lib/entryFilters.ts`, `lib/sections.ts`, `lib/entryCopies.ts` and `lib/itemConditions.ts` hold domain rules
  although node-ts-core keeps `lib/` domain-free, on purpose: every section module needs them, `entryCopies.ts`
  (first copies, "only copy here", the entry row lock) runs inside other modules' transactions, so it cannot sit
  behind one module's service, and `itemConditions.ts` (each section's conditions, issue #100) is checked by both
  the entries and the collections services (collections already imports entries, so not the other way).
  `entryFilters.ts` (issue #101) also reads the tags and images every section's list filters by, and runs that
  list's page read (`readEntryListPage`: the sort's parts counted and read in one transaction).
  Only its details table, schema, filters and pages are its own. An entry's category is optional except for a funko
  (a check constraint). Do not copy the funko code instead.
  Funko repositories call the entry id `funkoId`, so the `/funkos` API is unchanged. The funko identity
  (category, number, name, chase, exclusive) spans both tables, so only the service's duplicate guard checks it.
- Every funko has a series (issue #40). `funko_details.series_id` is NOT NULL with `ON DELETE RESTRICT`, like a
  book's (optional) `series_id`, also RESTRICT: `DELETE /series/:id`, like `DELETE /categories/:id`, answers 409 while any entry (a funko, a
  book) uses it, in its section's words ("Books still use this series...", "Sets still use this theme..."), caught
  by SQLSTATE with `isRestrictViolation()`; the mock handlers say the same. No made-up "Unknown" series. Create and
  update never leave a funko without one; the web forms, yup schemas and mock handlers refuse it too.

## Git workflow

- `main` is protected by GitHub rulesets: no direct push, no force push, every change lands through a pull request.
- New branches must be `feature/<id>-<slug>` or `issue/<id>-<slug>` (other names are refused on push), where `<id>`
  is the GitHub issue it adds or fixes. Open the issue first (`gh issue create`) when there is none.
- The PR body says `Closes #<id>`. Merge with "Rebase and merge" (`gh pr merge --rebase`) when possible, for a
  linear history; `--squash` only when a rebase is refused. So keep PR branches linear: when one conflicts with
  `main`, `git rebase github/main` and force-push the branch (only `main` blocks force push), never merge `main` in.
  The branch is deleted on merge.
- The remote is named `github`, not `origin`.

## Commands

Inside `api/`:

```
yarn dev            # applies pending migrations, then http://localhost:3000, OpenAPI at /docs
yarn test           # Vitest: a copy of a migrated template db + temp uploads folder per test file
yarn typecheck && yarn lint && yarn test   # the definition of green
yarn db:migrate     # prisma migrate dev: apply, or --name=<change> after a schema edit (commit prisma/)
yarn db:seed        # example data with placeholder images; with nobody set up, user mario / collection-dev-password-123
yarn images:prune   # delete image files no row references
yarn auth:reset     # locked out: remove every passkey, password and session (the user row stays), print a new setup link
```

Inside `web/`:

```
yarn dev                         # http://localhost:5173/home, real API on :3000 (VITE_USE_MOCKS=true for MSW mocks)
yarn dev:mocks                   # MSW mocks, signed in as Mario; dev:signed-out, dev:setup, dev:big
yarn tsc -b && yarn lint && yarn test && yarn test-e2e   # the definition of green (e2e starts its own dev server on 5199, desktop + phone)
yarn build                       # also fails when dist/ holds anything dev-only (scripts/checkProductionBundle.ts)
yarn dlx shadcn@latest add <component>                   # vendors into src/common/components/ui/ (root tsconfig holds the paths)
```

## Gotchas

- Yarn 4.18 has a package age gate: the newest point releases are refused ("quarantined"). Pick an older range.
- Yarn 4 never runs `pre*` / `post*` script hooks: write the step into the script itself. The web's `build` ends with
  `scripts/checkProductionBundle.ts` (fails if `dist/` holds dev-only code).
- No `.then()` chains, no `process.env` outside `config/env.ts` (the test exceptions are commented in
  `src/setupTests.ts` and `src/testGlobalSetup.ts`), no cross-module `.repository.ts` imports: go through the
  other module's service.
- `yarn test` in `api/` needs Postgres on `localhost:5432` with a `collectionhub` role that may create databases
  (`api/README.md`, "Run"). It does not start at login (Mario's choice, 2026-10-31): `yarn postgres:start` /
  `yarn postgres:stop`. Each test file gets its own copy of a migrated template database.
- Prisma (decided 2026-10-31): the generated client (`src/generated/prisma`, git-ignored) is imported by
  repositories, `lib/prisma.ts`, `lib/databaseErrors.ts`, the `Prisma.sql` helpers in `lib/likePatterns.ts` and
  `lib/sqlFragments.ts`, the shared list pieces in `lib/entryFilters.ts` (every section's filters, tags and images
  included, its sorts, and `readEntryListPage`, which reads a list page in one transaction), the copy rule's queries in
  `lib/entryCopies.ts`, each `<section>.type.ts` (type-only, for
  `satisfies Prisma.EntryWhereInput` on its `<SECTION>_ENTRY_WHERE`), and test/seed code. Raw SQL only where Prisma can't express it (the full list in `api/README.md`, Layout): three
  reads (the funko list, the item list with its numeric `number` sort and relevance, collection totals as price ×
  quantity), the locks (`lockEntries` `FOR UPDATE` in `lib/entryCopies.ts`, the collection row `FOR UPDATE` in
  `collections/basics/basics.repository.ts` delete and `FOR SHARE` in `items.repository.ts` move, setup's
  `LOCK TABLE` in `auth/setup/setup.repository.ts`) and health's `select 1`. DB errors map by Postgres
  SQLSTATE (`lib/databaseErrors.ts`), not Prisma code. Ids are capped at 2^31 − 1 (`lib/ids.ts`). Prisma's
  `contains`, and an insensitive `equals` / `startsWith`, do not escape `%`/`_`: always use `containsText()`,
  `equalsText()` or `startsWithText()` (`lib/likePatterns.ts`). Check constraints, the one-default
  partial index and the default collections live by hand in the migration SQL (Prisma ignores them, so
  `migrate dev` never drops them).
  In production, migrations run in their own one-shot `migrate` container before the api (`compose.yaml`), never at
  app start. In dev, `yarn dev` runs `prisma migrate deploy` + `prisma generate` first (never makes or resets one).
  Prisma refuses `migrate reset` from an AI agent: ask Mario, or have him run it.
- `src/lib/imageStorage.ts` is the only file that imports `sharp` or touches the uploads folder.
- Modules are split by job, always, not by size (issue #51, decided 2026-11-01; this repo only, not the skills): one
  folder per job under `src/modules/<module>/`, holding that job's route, service, repository, schema, types,
  helpers and tests, each named `<job>.<kind>.ts` (`funkos/removal/removal.service.ts`, `removal.schema.ts`,
  `removal.route.test.ts`; a second test or helper adds a word: `signIn.recentSignIn.route.test.ts`).
  The module root keeps `<module>.route.ts`, which only registers its jobs' routes, plus what two or more of its jobs
  share, named `<module>.<kind>.ts` (`funkos.repository.ts` for the shared row reads, `auth.service.ts`), the types
  other modules read (`<module>.type.ts`) and tests that cross its jobs (`auth.route.test.ts`). A module's plain
  create/read/update/delete job is `basics/`. A module with one job stays flat (`categories`, `series`, `tags`,
  `images`, `export`, `stats`, `suggest`, `health`, `managedLists`, and the sections `statues`, `media`, `games`,
  `lego`, `books`). `entries` is the shared root every section uses (`entries.service.ts`, `.repository.ts`, `.type.ts`)
  plus one job, `images/` (`/entries/:entryId/images`). Another module is reached through its service (or
  `.type.ts`), never its `.repository.ts`; a module's own repository may query any table with Prisma. Only the auth
  jobs take the `AuthSession` (a recent sign-in, the token); no other service knows who is signed in.
- Run the `node-ts-audit` skill on `api/` and `react-ts-audit` on `web/` before calling a change done.

## Web specifics

- Sections: `LIVE_SECTIONS` in `@utils/sectionUtils` is the one list of live sections; adding one means adding it there
  plus its entries in the section maps (the compiler asks). Section pages read their section from
  `context.get(sectionContext)` (loaders/actions) and `useSection()` / `useSectionPaths()` (components); links use
  `sectionRoutesPaths(section)`, never a literal path.
- `src/common/components/ui/**` is vendored shadcn code: kebab-case files, several named exports, lint overrides.
  The one exception to "file name = default export". Wrap it in team-named components; never restyle it in place.
  One local addition (issue #113): `ComboboxChip` in `ui/combobox.tsx` takes `removeLabel`, the icon-only remove
  button's `aria-label` ("Remove Owned"), and nothing else (no styling). Keep it when re-vendoring.
- Colours are semantic tokens only (`bg-background`, `text-primary`, `ring-ring`), defined in `src/index.css` from
  two ramps: warm grey (stone) for everything, one teal accent from the logo for buttons, links, focus and selection.
  No `dark:` colour overrides, no hex in a component.
- The hand cursor and a muted hover background on every clickable control come from one rule in `src/index.css`
  (base layer; unlayered for the vendored menu/select/combobox items, which set `cursor-default`). A control's own
  `cursor-*` / `bg-*` / `hover:bg-*` utility wins; never add `cursor-pointer` per component.
- Every write is a React Router action through `useFetcher`; `fetcher.submit` returns a promise, so `void` it.
- The signed-in user lives in React Router middleware (decided 2026-10-31 by Mario): the shell route's
  `signedInUserMiddleware` (`src/application/routes/`) asks `/auth/status` once, keeps it until sign-out, a 401 or a
  password save, and puts it in the router `context`. Loaders and actions read `context.get(signedInUserContext)`;
  components use `useSignedInUser`. Never call `getStatus()` again.
- One read calls a service outside a loader, on purpose (kept 2026-10-23): the type-ahead in
  `common/hookUtils/useSuggestions.ts` (an effect, debounced). Do not add another without asking.
  Forms use `useFormCompat` (`'use no memo'`) with `<Field>` + `<Controller>` + `yupResolver`.
- List state (q, filters, sort, page) lives in the URL through `useListParams` / `useItemListParams`; the loader
  reads it and the mocks filter, sort and page the same way.
- A section's preferences live on its Configurations page (issue #93), never in Settings: "New entries go into" is
  the server's default collection (one per section; every Add page starts with it ticked; Funko's "Add another"
  keeps the last picks in memory only), and each list's layout (entries, collections, items in a collection) is a
  browser key per section, `sectionLayoutStorageKey()` → `collectionhub.<section>.<list>Layout`. Settings keeps only
  app-wide preferences (theme, sidebar). The Images page remembers the last view picked on it (issue #134), with no
  setting of its own.
- Things that come and go glide (View Transitions; `index.css` sets the timing, reduced motion turns them off):
  rows the server adds or removes are wrapped in React's `<ViewTransition default={LIST_ITEM_TRANSITION_CLASS}>`;
  a local state change runs through `withViewTransition` (`@utils/viewTransitionUtils`). Never React Router's
  `viewTransition` option on `setSearchParams` or a fetcher (deprecated, and it aborts React's); search keystrokes
  use `flushSync` so typing never animates.
- The React Compiler lint forbids setState in an effect: derive state during render (the previous-prop pattern) or
  move the write into the event handler.
- `VITE_BASE_API_URL` is always `/api` (same origin): Vite proxies it in dev, Caddy in production. Image URLs from
  the API are `/uploads/...` and need no rewriting.
- `LinkButton` keeps `role="link"` (Base UI would announce a button); the desktop `<main>` is shadcn's
  `SidebarInset`, so the content wrapper is a `div`.
- Mock mode: `src/mocks/mockStore.ts` is an in-memory copy of the API seed; `resetMockStore()` runs after each
  Vitest test and before each Playwright test. Handlers read and write that store, so mocks behave like a database;
  there are no per-handler `create*MockModel` factories (decided 2026-10-23, overriding the mocks skill here).
  `yarn dev:big` adds 300 generated entries to every section (`VITE_MOCK_EXTRA_ENTRIES`), never in tests.
- The "Development mode" banner on the sign-in page exists only under `import.meta.env.DEV`; `yarn build` ends with
  `scripts/checkProductionBundle.ts` (Yarn 4 runs no `pre`/`post` hooks), which fails any build that still holds it.
