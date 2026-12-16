# MyCollectionHub — API

Fastify 5 + zod 4 + Prisma 7 on PostgreSQL, Node 26, TypeScript. Stores the entries of every section, the collections and their items,
the tags, and the uploaded images (three WebP sizes each). Built from `node-fastify-template`.

## Run

```bash
corepack enable          # once per machine
yarn install             # also generates the Prisma client (src/generated/, git-ignored)
cp .env.example .env     # defaults are fine for local work
yarn db:seed             # optional: example data with placeholder images and the dev sign-in (Scripts)
yarn dev                 # applies pending migrations, then http://localhost:3000, OpenAPI UI at /docs
```

`yarn typecheck && yarn lint && yarn test` is the definition of green.

It needs a PostgreSQL 18 server on `localhost:5432` with a `collectionhub` role that may create databases. How to get one
on macOS, Linux or Windows (Docker or a local install): the root [README](../README.md#run-it-locally-development).
`yarn test` says so when it is not running. With Homebrew, `yarn postgres:start` / `yarn postgres:stop` turn it on
and off.

The tests make their own databases on that server (`collectionhub_test_*`, dropped after the run): one migrated template,
then a copy of it per test file, so files run in parallel without seeing each other's rows.

## Scripts

| Script                                       | Does                                                                                                                                                                                                                                                                                                               |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `yarn dev`                                   | Applies pending migrations (`prisma migrate deploy`) and regenerates the client, then runs `src/server.ts` with `--watch` and `.env`                                                                                                                                                                               |
| `yarn build`                                 | Compiles to `dist/` (`tsconfig.build.json`)                                                                                                                                                                                                                                                                        |
| `yarn start`                                 | Runs `dist/server.js`                                                                                                                                                                                                                                                                                              |
| `yarn typecheck`                             | `tsc --noEmit`                                                                                                                                                                                                                                                                                                     |
| `yarn lint`                                  | ESLint + Prettier check                                                                                                                                                                                                                                                                                            |
| `yarn test`                                  | Vitest: its own Postgres database and temp uploads folder per test file                                                                                                                                                                                                                                            |
| `yarn db:migrate`                            | Applies pending migrations; after a schema edit, `--name=<change>` makes one (commit `prisma/`)                                                                                                                                                                                                                    |
| `yarn db:deploy`                             | Applies pending migrations, never makes one (what the container runs)                                                                                                                                                                                                                                              |
| `yarn db:generate`                           | Regenerates the Prisma client (`yarn install` already does)                                                                                                                                                                                                                                                        |
| `yarn postgres:start` / `yarn postgres:stop` | Turns the local Postgres (Homebrew) on or off; it never starts at login                                                                                                                                                                                                                                            |
| `yarn db:seed`                               | Local only (refuses `NODE_ENV=production`). Example data for every section (about 30 to 40 entries each, with categories, managed-list values, tags, placeholder images, and items in "Owned" and "Wishlist"); with nobody set up yet, the user `mario` signing in with the password `collection-dev-password-123` |
| `yarn db:studio`                             | Prisma Studio                                                                                                                                                                                                                                                                                                      |
| `yarn images:prune`                          | Deletes image files no row references                                                                                                                                                                                                                                                                              |
| `yarn auth:reset`                            | Locked out: removes every passkey, password and sign-in (the user row and the collections stay), prints a new setup link                                                                                                                                                                                           |

## Environment

Read once in `src/config/env.ts` (zod); the process exits on an invalid value. Only that file touches `process.env`.

| Variable                 | Default                 | Meaning                                                                                     |
| ------------------------ | ----------------------- | ------------------------------------------------------------------------------------------- |
| `NODE_ENV`               | `development`           | `development`, `test` or `production`                                                       |
| `LOG_LEVEL`              | `info`                  | pino level                                                                                  |
| `PORT`                   | `3000`                  |                                                                                             |
| `DATABASE_URL`           | (required)              | PostgreSQL URL: `postgresql://collectionhub:collectionhub@localhost:5432/collectionhub_dev` |
| `APP_ORIGIN`             | `http://localhost:5173` | The address the app is opened at; https in production. Passkeys are tied to its host name   |
| `DATABASE_PASSWORD_FILE` | (none)                  | A file holding the database password, put into `DATABASE_URL` at start-up (Docker uses it)  |
| `TRUST_PROXY_HOPS`       | `0`                     | Proxies in front (2 in Docker: the home server's Caddy, then the app's), for the client IP  |
| `CORS_ORIGINS`           | (none)                  | Browser origins, comma-separated, never `*`; empty = off                                    |
| `UPLOADS_DIR`            | `./data/uploads`        | Where image files live (the Docker volume mounts over it)                                   |
| `MAX_IMAGE_BYTES`        | `5242880`               | Per uploaded file                                                                           |
| `MAX_IMAGES_PER_ENTRY`   | `10`                    |                                                                                             |
| `IMAGE_LARGE_PX`         | `2000`                  | Longest side of the `lg` size                                                               |
| `IMAGE_MEDIUM_PX`        | `1200`                  | `md` size                                                                                   |
| `IMAGE_SMALL_PX`         | `480`                   | `sm` size (grid thumbnails; kept this large on purpose)                                     |

## Data model

| Table                  | What                                                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `categories`           | A line in one section; for Funko as printed on the box: "Pop! Marvel" (name unique per section)                           |
| `series`               | The show, film or game an entry comes from: "Daredevil: Born Again" (name unique per section)                             |
| `entries`              | One thing of a section, kept only while it has an item (ADR 0005): section, name, category (optional, except for a funko) |
| `funko_details`        | What only a funko has, keyed by its entry: number, type, series, chase / exclusive, barcode                               |
| `statue_details`       | What only a statue has, keyed by its entry: maker and scale (both optional)                                               |
| `makers`, `scales`     | Managed lists of a section (name unique per section); a value a statue uses cannot be deleted                             |
| `media_details`        | What only a Media title has, keyed by its entry: type, format, year (all optional)                                        |
| `game_details`         | What only a game has, keyed by its entry: platform, format, year (all optional)                                           |
| `lego_details`         | What only a Lego set has, keyed by its entry: set number (unique when present), pieces, year                              |
| `platforms`            | The Games section's managed list; a platform a game uses cannot be deleted                                                |
| `book_details`         | What only a book has, keyed by its entry: author, series, ISBN (unique), format, volume                                   |
| `authors`              | The Books section's managed list; an author a book uses cannot be deleted                                                 |
| `entry_images`         | An image of an entry: position, byte size, three WebP sizes + blur placeholder, upload time                               |
| `collections`          | A list in one section (name unique per section): "Owned" (its one default), "Wishlist" (both built in)                    |
| `collection_items`     | One entry in one collection: quantity, condition, price, currency, date, notes                                            |
| `collection_item_tags` | Item ↔ tag                                                                                                                |
| `tags`                 | A label for one section's items (name unique per section), mainly the box ("Box 3")                                       |
| `users`                | The one person who signs in: name, WebAuthn user handle, lower-case username, argon2id hash                               |
| `passkeys`             | A passkey's public key, counter and name (the private key never leaves the device)                                        |
| `sessions`             | A signed-in browser: SHA-256 of the cookie token, how it signed in, sign-in and last-seen times                           |
| `auth_challenges`      | One-use, 5-minute challenges for passkey ceremonies                                                                       |
| `setup_codes`          | SHA-256 of the first-run code, only until someone sets the app up                                                         |

Value sets: funko `type` is one of `POP`, `POP_DELUXE`, `POP_RIDES`, `POP_MOMENT`, `POP_TOWN`, `POP_ALBUM`, `POP_JUMBO`,
`POP_KEYCHAIN`, `SODA`, `BITTY_POP`, `MYSTERY_MINI`, `OTHER`; item `condition` is null or one of its entry's section's
(`SECTION_CONDITIONS` in `src/lib/itemConditions.ts`): Funko and Statues `MINT_IN_BOX`, `BOX_DAMAGED`, `OUT_OF_BOX`;
Books `NEW`, `LIKE_NEW`, `GOOD`, `WORN`; Media `SEALED`, `LIKE_NEW`, `GOOD`, `SCRATCHED`; Games `SEALED`,
`COMPLETE_IN_BOX`, `LOOSE` ("Disc or cartridge only"); Lego `SEALED`, `COMPLETE`, `INCOMPLETE`. Another section's
answers 400 in words ("Books take one of these conditions: New, Like new, Good, Worn") on create `copies`, add, update
and the item list's `condition` filter; `section` is `FUNKO`, `STATUES`, `BOOKS`, `MEDIA`, `GAMES` or `LEGO`
(`docs/adr/0004-fixed-sections.md`). The migrations insert an "Owned" (the default) and a "Wishlist" in every section,
marked `is_built_in`: they can be renamed, never deleted. An item's collection and tags are in its entry's section; a
funko's category and series are Funko ones.

## Sign-in

One user, with a passkey or a username and password (`docs/adr/0003-single-user.md`,
`docs/adr/0002-passwords-next-to-passkeys.md`). Every route
needs a session except `/health`, `/ready`, `GET /auth/status`, the four setup / login ceremony routes and
`POST /auth/login/password`, which say so with
`config: { isPublic: true }`; the image files under `/uploads` need one too. `src/plugins/auth.plugin.ts` holds the
check, locked by default, and `auth.route.test.ts` calls every route in the OpenAPI document without a cookie.

- **First run.** While nobody has set the app up, each start prints a one-time link (`<APP_ORIGIN>/setup?code=...`)
  on stdout as plain text, kept out of the structured log. The code makes the first passkey; it is stored only as a SHA-256 and dies once used.
- **Session.** A random 256-bit token in an `HttpOnly`, `SameSite=Strict`, `Path=/` cookie (`__Host-session` over
  https, `session` on the plain-http dev server); the database keeps its SHA-256. It lasts 30 days from the sign-in,
  ends after 7 days unused, and a new one replaces the browser's old one at every sign-in. It records how it was
  opened (`PASSKEY` or `PASSWORD`); only a passkey session points at its passkey.
- **Passkeys.** `@simplewebauthn/server`: discoverable, user verification required, no attestation (any passkey
  manager works, Bitwarden included). Adding or removing one needs a recent sign-in (10 minutes); the last one can't go, and
  removing one ends every session it opened.
- **Password.** Set or changed in Settings (`PUT /auth/password`, with the username; answers the user), which needs a sign-in from the
  last 10 minutes and ends every other session a password opened. At least 15 characters, no character-mix rules,
  refused when it is on the built-in common list (`assets/common-passwords.txt`, case ignored, no outside service).
  Stored only as an argon2id hash (`src/lib/passwordHash.ts`, Node's own `crypto.argon2`, 19 MiB, 2 passes).
  Usernames are 3–32 letters, digits, `.`, `-` or `_`, compared lower-case. A wrong username, a wrong password and
  a user with no password all get the same 401 `SIGN_IN_FAILED`, after the same hashing time.
- **Recent sign-in.** Changing a passkey or the password needs a sign-in from the last 10 minutes (`assertRecentSignIn`, else 403 `REAUTH_REQUIRED`). Either way of signing in renews it: a passkey
  through `POST /auth/login/verify`, or the password through `POST /auth/recent-sign-in`
  (`{ password }`, no username). Both replace the session with a fresh one; the
  password one becomes a `PASSWORD` session. A wrong password and a user with no password get the same 401
  `SIGN_IN_FAILED`, it has the sign-in's limit (5 tries a minute per address, its own count) and never locks
  anyone out.
- **Cross-site writes.** Any non-GET request whose `Sec-Fetch-Site` is not `same-origin`/`none`, or whose `Origin`
  is not `APP_ORIGIN`, answers 403 `CROSS_SITE_REQUEST`.
- **Limits.** The ceremony routes allow 10 requests a minute per address (5 attempts); password sign-in allows 5.
  There is no lockout: anyone could trigger one against the owner.
- **Locked out.** `docker compose exec api node dist/cli/resetAuth.js` removes every passkey, password and session and prints a new setup
  link (`yarn auth:reset` in dev). The user row, the entries and the collections stay, and the next setup gives
  the user a new passkey instead of making a second one.

API answers carry `Cache-Control: no-store`; image files `private, max-age=31536000, immutable`.

## Endpoints

Interactive docs with every schema: `GET /docs` (dev only). Auth: `GET /auth/status`, `POST /auth/setup/{options,verify}`,
`POST /auth/login/{options,verify,password}`, `POST /auth/recent-sign-in`, `PUT /auth/password`, `POST /auth/logout`, `POST /auth/logout-everywhere`, `GET|POST /auth/passkeys`
(`/options`, `/verify`), `DELETE /auth/passkeys/:passkeyId`. Every list endpoint takes `page` (1-based), `size`
(max 100), `sorting_fields` and `direction` (`ASC` | `DESC`) and answers `{ data, totalResultNumber, currentPage }`.
Text filters are case-insensitive "contains"; id filters take a comma-separated list. The category, series,
collection and tag lists take `section` and create bodies take `section` too (required: a 400 `VALIDATION_ERROR` whose
issue reads `Name a section: ...`, never a Funko default); a patch cannot
change it, and names are unique per section.

| Method and path                                                                                    | What                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /health`, `GET /ready`                                                                        | Liveness, readiness (database reachable)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `GET /categories?section=`                                                                         | List with `entryCount`; `name`; sort `NAME` \| `CREATION_DATE`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `GET /categories/:id`                                                                              |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `POST /categories`                                                                                 | `{ section, name }`; 409 when the name is taken                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `PATCH /categories/:id`                                                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `DELETE /categories/:id`                                                                           | 409 in words while any entry uses it ("Sets still use this theme...": the words follow the section)                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `GET /series?section=`                                                                             | List with `entryCount` (funkos, or books for a Books series); `name`; sort `NAME` \| `CREATION_DATE`                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `GET /series/:id`                                                                                  |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `POST /series`                                                                                     | `{ section, name }`; 409 when the name is taken                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `PATCH /series/:id`                                                                                |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `DELETE /series/:id`                                                                               | 409 in words while any entry (a funko, a book) uses it, in its section's words                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `GET /funkos`                                                                                      | List and search: `q` searches every field; named params narrow one (below)                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `GET /funkos/:id`                                                                                  | With all its images                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `POST /funkos`                                                                                     | `collectionIds` (below) plus the funko's fields; 409 with `existingId` when the same funko already exists                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `PATCH /funkos/:id`                                                                                | Partial update; the same 409 rules                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `DELETE /funkos/:id`                                                                               | 409 `IN_COLLECTIONS` while it sits in a collection, naming them; `?force=true` removes it from them and deletes it with its images                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `GET /statues`                                                                                     | List and search statues: `q` (name, category, maker, scale, collection, tag), `categoryId`, `collectionId`, `tagId`, `makerId`, `scaleId`, and the shared list params (below)                                                                                                                                                                                                                                                                                                                                                                           |
| `GET /statues/:id`                                                                                 | With all its images                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `POST /statues`                                                                                    | `{ name, collectionIds, categoryId?, makerId?, scaleId? }`: only the name and `collectionIds` are required; each id must be a Statues one (400)                                                                                                                                                                                                                                                                                                                                                                                                         |
| `PATCH /statues/:id`                                                                               | Partial update; null clears an optional field                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `DELETE /statues/:id`                                                                              | 409 `IN_COLLECTIONS` while it sits in a collection; `?force=true` removes it from them first                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `GET /makers?section=`, `GET /scales?section=`                                                     | A managed list of one section (section required), with `entryCount`; `name`; sort `NAME` \| `CREATION_DATE`                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `GET /makers/:id`, `POST`, `PATCH`, `DELETE`                                                       | `POST { section, name }` (409 when taken in the section); delete answers 409 in words while entries use it. Same for `/scales`                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `GET /media`                                                                                       | List and search Media titles: `q` (name, category, collection, tag), `categoryId`, `collectionId`, `tagId`, `type`, `format` (comma lists of the fixed values), and the shared list params (below); sort also `YEAR` (no year last)                                                                                                                                                                                                                                                                                                                     |
| `GET /media/:id`                                                                                   | With all its images                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `POST /media`                                                                                      | `{ name, collectionIds, categoryId?, type?, format?, year? }`: only the name and `collectionIds` are required; `type` is `MOVIE` \| `TV_SERIES` \| `MUSIC`, `format` `DVD` \| `BLU_RAY` \| `UHD_4K` \| `CD` \| `VINYL`, `year` 1870–2100                                                                                                                                                                                                                                                                                                                |
| `PATCH /media/:id`, `DELETE /media/:id`                                                            | As for statues                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `GET /games`                                                                                       | List and search games: `q` (name, genre, platform, collection, tag), `categoryId` (the genre), `collectionId`, `tagId`, `platformId`, `format` (a comma list of the fixed values), and the shared list params (below); sort also `YEAR` (no year last)                                                                                                                                                                                                                                                                                                  |
| `GET /games/:id`                                                                                   | With all its images                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `POST /games`                                                                                      | `{ name, collectionIds, categoryId?, platformId?, format?, year? }`: only the name and `collectionIds` are required; `format` is `DISC` \| `CARTRIDGE` \| `DIGITAL_CODE`, `year` 1870–2100                                                                                                                                                                                                                                                                                                                                                              |
| `PATCH /games/:id`, `DELETE /games/:id`                                                            | As for statues                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `GET /lego`                                                                                        | List and search Lego sets: `q` (name, theme, set number, collection, tag), `categoryId`, `collectionId`, `tagId`, and the shared list params (below); sort also `SET_NUMBER` (as text) \| `YEAR`, sets without the value last                                                                                                                                                                                                                                                                                                                           |
| `GET /lego/:id`                                                                                    | With all its images                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `POST /lego`                                                                                       | `{ name, collectionIds, categoryId?, setNumber?, pieceCount?, year? }`: only the name and `collectionIds` are required; the category (its theme) must be a Lego one (400); 409 `CONFLICT` naming the set number (and `existingId`) when another set has it                                                                                                                                                                                                                                                                                              |
| `PATCH /lego/:id`, `DELETE /lego/:id`                                                              | As for statues; the same 409 for a set number another set has                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `/platforms`                                                                                       | The Games section's managed list, the same five routes as `/makers`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `GET /books`                                                                                       | List and search books: `q` (name, category, author, series, ISBN typed with or without hyphens, collection, tag), `categoryId`, `collectionId`, `tagId`, `authorId`, `seriesId`, `format` (a comma list of the fixed values), and the shared list params (below)                                                                                                                                                                                                                                                                                        |
| `GET /books/:id`                                                                                   | With all its images                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `POST /books`                                                                                      | `{ name, collectionIds, categoryId?, authorId?, seriesId?, isbn?, format?, volumeNumber? }`: only the name and `collectionIds` are required; each id must be a Books one (400); the ISBN is stored without hyphens or spaces, 10 or 13 digits, and one another book has is a 409 in words; `format` is `HARDCOVER` \| `PAPERBACK` \| `COMIC` \| `MANGA`                                                                                                                                                                                                 |
| `PATCH /books/:id`, `DELETE /books/:id`                                                            | As for statues                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `/authors`                                                                                         | The Books section's managed list, the same five routes as `/makers`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `POST /entries/:id/images`                                                                         | Multipart, field `file` (several allowed); makes the three sizes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `POST /entries/:id/images/from-url`                                                                | `{ url }`: downloads a public image and stores it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `PATCH /entries/:id/images/order`                                                                  | `{ imageIds }`: the first one is the primary                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `POST /entries/:id/images/:imageId/rotate`                                                         | `{ degrees: 90 \| 180 \| 270 }` clockwise; the image gets new URLs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `DELETE /entries/:id/images/:imageId`                                                              |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `GET /collections?section=`                                                                        | List with counts, money spent and `isBuiltIn`; sort `NAME` \| `CREATION_DATE`                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `GET /collections/:id`                                                                             |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `POST /collections`                                                                                | `{ section, name, notes?, isDefault? }`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `PATCH /collections/:id`                                                                           | `isDefault: true` moves the default here                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `DELETE /collections/:id`                                                                          | Removes its items; 409 `BUILT_IN_COLLECTION` for an Owned or Wishlist (first); 409 for the default one; 409 `LAST_COPY` (with `entryIds`) while it holds some entries' only copy, unless `?force=true`, which deletes those entries and their images too                                                                                                                                                                                                                                                                                                |
| `GET /collections/:id/items`                                                                       | Items of one collection (filters below)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `GET /collections/:id/items/:itemId`                                                               |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `POST /collections/:id/items`                                                                      | `{ entryId, quantity?, condition?, purchasePriceCents?, purchaseCurrency?, purchasedAt?, notes?, tagIds? }`; 409 with `existingId` when already there                                                                                                                                                                                                                                                                                                                                                                                                   |
| `PATCH /collections/:id/items/:itemId`                                                             | `tagIds` replaces the whole set                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `POST /collections/:id/items/:itemId/move`                                                         | `{ toCollectionId }`: keeps tags, notes and purchase data                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `DELETE /collections/:id/items/:itemId`                                                            | 409 `LAST_COPY` (with `entryIds`) when it is its entry's only copy: delete the entry instead                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `GET /tags?section=`                                                                               | Tags with item counts; `name`; sort `NAME` \| `CREATION_DATE`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `GET /tags/:id`, `POST`, `PATCH`, `DELETE`                                                         | `POST { section, name, notes? }`; delete only removes the label from items                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `GET /suggest?q=&section=`                                                                         | Search-bar suggestions across the comma-separated sections (required): `entries` (each section's first 5 found by its own list's `q`, so by its own fields too: series, maker, author, ISBN, platform, set number; each an entry summary with its section's `details`, like an item's), and each section's categories, series, collections, tags, each with its `section`                                                                                                                                                                               |
| `GET /stats?section=`                                                                              | Totals for one section's home (`section` required): the entries in its collections (`entryCount`, categories, images and bytes, and `entryCount` per category), and each of its collections                                                                                                                                                                                                                                                                                                                                                             |
| `GET /images`                                                                                      | Every stored image (rows with their entry and upload time, plus loose files no row uses); each entry carries its `section` and `code` (a funko's number, a set's number, a book's ISBN, else null); `q` (file name, entry name or code), `hasEntry`, `section` (that section's images only, no loose files), sort `SIZE` (default, biggest first) / `CREATION_DATE` / `NAME`                                                                                                                                                                            |
| `GET /images/groups`                                                                               | The same, one group per entry with its count and total size (loose files last); same params                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `GET /export`                                                                                      | Everything as one JSON download, a block per section with its own lists, entries (with their images), collections, tags and items (by `entryId`, with `tagIds`): `funko` (categories, series, funkos), `statues` (categories, makers, scales, statues), `media` (categories, titles), `games` (categories, platforms, games), `lego` (categories, sets), `books` (categories, authors, series, books)                                                                                                                                                   |
| `GET /export/items.csv`                                                                            | One CSV line per item of every section: a `section` column, the shared columns (collection, entry, name, category, then the item's) and every section's own (`number`, `maker`, `author`, `platform`, `set_number`...), empty where they do not apply                                                                                                                                                                                                                                                                                                   |
| `GET /export/entries.{csv,json,xlsx}`                                                              | One `section`'s entries (required), or those of one `categoryId`, `seriesId`, `makerId`, `scaleId`, `platformId`, `authorId`, `collectionId`, `tagId` or `entryId` of it: CSV and spreadsheet one line per entry and item with the section's own columns, JSON one object per entry with its items; every format links each image (`image_urls` / `imageUrls`), and a single entry's spreadsheet embeds its images on an Images sheet; named after the filter (`category-pop-marvel.xlsx`, `statue-groot.csv`), 404 for an id the section does not have |
| `GET /export/{categories,series,makers,scales,platforms,authors,collections,tags}.{csv,json,xlsx}` | One `section`'s whole list (names, entry counts, notes, totals; a list the section lacks is empty); `?includeEntries=true` adds their entries: folded under each row in the spreadsheet, the CSV's lines (each once), or nested per row in the JSON's `rows`                                                                                                                                                                                                                                                                                            |
| `GET /export/images.{csv,json,xlsx}`                                                               | Every stored image: its entry (id, section, name, code), file, size, upload date and absolute links to the three sizes (never the files)                                                                                                                                                                                                                                                                                                                                                                                                                |
| `GET /uploads/...`                                                                                 | The image files (immutable, cached for a year)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

The shared list params, the same on every section's list (`/funkos`, `/statues`, `/media`, `/games`, `/lego`, `/books`;
`lib/entryFilters.ts`): `q`, `categoryId`, `collectionId`, `tagId`, `hasTags` (false: no copy carries a tag),
`hasImages`; sort `RELEVANCE` (exact name, then names starting with `q`, then the rest; the default with `q`), `NAME`
(the default without), `CREATION_DATE`, `CATEGORY` (entries with no category last either way).

A funko's `barcode` (optional, its box's UPC or EAN) is 8 to 14 digits, sent with or without spaces and hyphens and
stored without them; an empty string or null clears it. Not unique. `q` finds it by any part of its digits
(`matchedOn` `BARCODE`).

`GET /funkos` filters: `q`, `name`, `number`, `exclusive`, `type`, `isChase`, `categoryId`, `category`,
`seriesId`, `series`, `tagId`, `tag`, `collectionId`, `collection`, `notInCollectionId`, `hasTags`, `hasImages`; sort
`RELEVANCE` (default with `q`), `NAME`, `NUMBER`, `CREATION_DATE`, `CATEGORY`, `SERIES`. Each hit carries `category`,
`series`, `matchedOn` (which fields the search
hit, `SERIES` among them), `collections` (where it sits: id and name) and `primaryImage`. A funko body takes an
required `seriesId` (every funko has a series: left out or null answers 400 on a `POST`, null answers 400 on a
`PATCH`, which may only move it to another series; a missing series answers 400).

Every section's create (`POST /funkos`, `/statues`, `/media`, `/games`, `/lego`, `/books`) takes `collectionIds`: one or
more collections of the entry's section (at most 50; duplicates count once). The entry, its details and one plain item
per collection are saved together, or nothing. An optional `copies` object (the fields of `POST /collections/:id/items`
but `entryId`: quantity, condition, price, currency, date, notes, `tagIds` of the section) goes on each of those items:
none answers 400 ("Pick at least one collection"), a collection of another section or none at all 400 ("Collection 7 is
not a collection of the Statues section"). A `PATCH` never takes it; copies change through the collection item routes.
An entry is never left without a copy (`docs/adr/0005-no-catalogue.md`): removing its last item answers 409 `LAST_COPY`,
moving one is always fine.

Item list filters: `name`, `entryId`, `tagId`, `categoryId`, `seriesId` (a funko's or a book's), `condition`,
`purchasedFrom`, `purchasedTo`; sort `NAME`, `NUMBER` (a Funko collection only, 400 elsewhere), `CREATION_DATE`,
`UPDATE_DATE`, `PURCHASE_DATE`, `PURCHASE_PRICE` (default `CREATION_DATE`). Each item answers its `entry` summary and
`details`, its section's own facts tagged with `section` (a funko's number, type, series, chase and exclusive; a
statue's maker and scale; a book's author, series, format and volume; a title's type, format and year; a game's
platform, format and year; a set's number, pieces and year).

### Errors

One envelope: `{ code, message, issues?, existingId?, entryIds?, entries? }` (`entries`: `{ id, name }` of each entry
a `LAST_COPY` names).

| Status | `code`                                                   | When                                                                                           |
| ------ | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 400    | `VALIDATION_ERROR`                                       | Bad body or query; `issues` lists `{ path, message }`                                          |
| 400    | `COMMON_PASSWORD`                                        | The new password is on the common-password list                                                |
| 401    | `UNAUTHORIZED`                                           | No valid session (any route but the public ones)                                               |
| 401    | `SIGN_IN_FAILED`, `PASSKEY_FAILED`, `INVALID_SETUP_CODE` | A sign-in, passkey ceremony or setup code failed                                               |
| 403    | `CROSS_SITE_REQUEST`, `REAUTH_REQUIRED`                  | A write from another site; a passkey or password change needs a recent sign-in                 |
| 404    | `NOT_FOUND`                                              |                                                                                                |
| 409    | `CONFLICT`                                               | Duplicate or still referenced; `existingId` points at the twin                                 |
| 409    | `IN_COLLECTIONS`                                         | Deleting an entry that sits in a collection (naming them) without `?force=true`                |
| 409    | `BUILT_IN_COLLECTION`                                    | Deleting a section's Owned or Wishlist (whatever its name)                                     |
| 409    | `LAST_COPY`                                              | Removing an entry's only copy, or deleting a collection that holds some; `entryIds` names them |
| 409    | `ALREADY_SET_UP`, `NOT_SET_UP`, `LAST_PASSKEY`           | Setup done already / not yet; the only passkey                                                 |
| 413    | `PAYLOAD_TOO_LARGE`                                      | Image over `MAX_IMAGE_BYTES`                                                                   |
| 429    |                                                          | Rate limit (600 requests a minute per client)                                                  |
| 503    | `NOT_READY`                                              | `GET /ready`: the database does not answer                                                     |

## Images

`src/lib/imageStorage.ts` is the only file that imports `sharp` or touches the uploads folder. Each upload becomes
`data/uploads/entries/<entryId>/<uuid>.{lg,md,sm}.webp` (every section's entries; entry ids are unique across
sections) (2000 / 1200 / 480 px long edge, EXIF orientation applied,
metadata stripped) plus a tiny blurred data URI kept in the database as `placeholder`. A response carries
`url` (large), `mediumUrl`, `smallUrl` under `/uploads/...`, plus `width`, `height`, `sizeBytes`, `position` and
`createdAt`. Deleting an entry deletes its folder; `yarn images:prune` cleans up
anything a crash left behind (in the container: `docker compose exec api node dist/cli/pruneImages.js`).

## Layout

```
src/
  app.ts, server.ts       build the Fastify app; start it and shut down cleanly
  config/env.ts           the only reader of process.env
  cli/                    one-off scripts (images:prune, auth:reset)
  generated/prisma/       the Prisma client (generated, git-ignored)
  lib/                    Prisma client, database errors, LIKE patterns, SQL fragments and entry filters, error handler,
                          pagination, ids, query params, image storage, remote fetch, password hashing
  modules/<module>/       <module>.route.ts registers the jobs; shared pieces and cross-job tests beside it
    <job>/                <job>.route.ts, .schema.ts, .service.ts, .repository.ts, .route.test.ts (CLAUDE.md)
  plugins/                prisma, auth (the sign-in check) and uploads (multipart in, static files out)
assets/
  common-passwords.txt    common passwords of 15+ characters, refused as a new password (from SecLists)
prisma/
  schema.prisma           the models
  migrations/             SQL migrations (committed; the first one adds the rules Prisma cannot declare)
  seed.ts                 writes the example data (yarn db:seed)
  seedData/               the example rows, one file per section
```

Test helpers sit at the top of `src/`: `setupTests.ts` and `testGlobalSetup.ts` (the test databases, through
`testDatabases.ts`), `testDb.ts` (`resetTestDb()`) and `testFixtures.ts` (row factories, `signIn`).

Raw SQL (`$queryRaw` / `$executeRaw`) only where Prisma's query API cannot say it:

- three reads: `GET /funkos` (sorted by relevance, and numbers as numbers: 2 before 10,
  `funkos/basics/basics.repository.ts`), `GET /collections/:id/items` (numbers too, `items.repository.ts`) and the
  collection totals, price × quantity (`collections/basics/basics.repository.ts`, `stats/stats.repository.ts`);
- the locks: the last-copy rule's entry rows `FOR UPDATE` (`lockEntries`, `lib/entryCopies.ts`), the collection
  row `FOR UPDATE` on a collection delete (`collections/basics/basics.repository.ts`) and `FOR SHARE` on an item
  move (`collections/items/items.repository.ts`), and setup's `LOCK TABLE users, passkeys`
  (`auth/setup/setup.repository.ts`);
- the readiness check's `select 1` (`health/health.repository.ts`).

Everything else goes through Prisma's query API.

Rules that keep it tidy: no `.then()` chains, no cross-module `.repository.ts` imports (go through the other
module's service), multi-step writes run in one transaction, every route is covered by an `app.inject()` test.

## Adding a section

Statues was the first section built on the shared entry pieces; Books, Media, Games and Lego repeat it. What a new
section writes, and what it gets for free:

0. **The section itself** (Games, issue #128, was the first added after the others): its value in the `Section` enum
   and in `SECTIONS`, its `<SECTION>_SECTION` constant and its words in `SECTION_NAMES`, `SECTION_ENTRY_NOUNS`,
   `SECTION_ENTRY_PLURALS` and `SECTION_CATEGORY_NOUNS` (`lib/sections.ts`), its conditions in `SECTION_CONDITIONS`
   (`lib/itemConditions.ts`; a new condition value goes in the enum too). The enum value gets a migration of its own
   (`ALTER TYPE "section" ADD VALUE ... AFTER ...`): Postgres cannot use a value in the transaction that adds it, and
   the next migration inserts the section's "Owned" (default) and "Wishlist" with `is_built_in = true`.
1. **Migration** (`yarn db:migrate --name=<section>`): `<section>_details` keyed by `entry_id` (`ON DELETE CASCADE`), a
   table per new managed list (`section`, `name`, unique per section, like `makers`), and `ON DELETE RESTRICT` foreign
   keys from the details to them. Only the name is required; leave the rest nullable. A detail that must be unique
   when present (a Lego set number) is a partial unique index by hand at the end of the SQL, with any range checks;
   the service checks it first and answers a 409 in words with `existingId` (copy `modules/lego/`).
2. **Managed lists** (`modules/managedLists/`): the list's name in `MANAGED_LISTS` (`managedLists.type.ts`), its
   words in `MANAGED_LIST_WORDS` (`.service.ts`), its table in `MANAGED_LIST_TABLES` (`.repository.ts`, copy the
   makers block), a row in `LISTS` of `managedLists.route.test.ts` (its section, and a fixture that makes an entry
   using a value), and one line in `app.ts`:
   `app.register(managedListRoutes, { prefix: '/<list>', list: '<LIST>' })`. That gives `/<list>` with the
   409-in-words delete. Categories (and series) already exist per section; a section whose details point at
   `series` adds that relation to the `Series` model and its count to `entryCount` in `series.repository.ts` (Books).
3. **The section module** `modules/<section>/`, flat: a section has one job (create, read, update, delete, list), and
   a module with one job keeps its files at its root. `modules/lego/` is the complete example (a unique detail, its
   own sorts); `modules/books/`, `media/`, `games/` and `statues/` have the same shape. Each file:
   - `<section>.type.ts`: what other modules may import. `<SECTION>_ENTRY_WHERE` (which entries are its own: the
     section, with a details row; named after its `<SECTION>_SECTION` constant in `lib/sections.ts`, so
     `BOOKS_ENTRY_WHERE` for `BOOKS_SECTION`), any fixed value set (a Prisma enum plus an `as const` list), and every
     field limit, prefixed with the section (`LEGO_PIECE_COUNT_MAX`, `BOOK_VOLUME_MIN`).
   - `<section>.schema.ts`: the create body (only the name and `collectionIds: NewEntryCollectionIdsSchema`
     required, plus optional `copies: NewEntryCopiesSchema`) and its update,
     `.omit({ collectionIds: true, copies: true }).partial()` (copies never change through a patch),
     `ListXQuerySchema = EntryListQuerySchema.extend({ ...its filters })` (a fixed value set filtered with
     `enumListQuerySchema`), the responses. A section that sorts by a details column exports
     `<SECTION>_SORT_FIELDS = [...ENTRY_SORT_FIELDS, 'YEAR']` and its type, and extends `sorting_fields` with it.
   - `<section>.repository.ts`: its select (with `NAMED_SELECT` from `lib/entryFilters.ts`), `entryListWhere` with
     its own word conditions and filters, `entryListParts` (with a `DETAIL_SORT_COLUMNS` map for its own sorts:
     empty values last, then name and id) read through `readEntryListPage` with its select (the shared filters and
     sorts come for free), and create/update writing the entry and its
     details row, the details typed as `DetailFields`; create also writes its first copies with
     `collectionItems: firstCopiesCreate(collectionIds, copies)` (`lib/entryCopies.ts`).
   - `<section>.service.ts`: `ENTITY = SECTION_ENTRY_NOUNS[<SECTION>_SECTION]`, the reference checks (each id must be
     the section's: 400), the create through `addWithFirstCopies`, `getEntryExtras` for the image and
     collections, `deleteEntry` for the delete. A unique
     detail is checked before the write and again on the unique index (`isUniqueViolation`), both answering the
     same 409 with `existingId`.
   - `<section>.route.ts` and `<section>.route.test.ts`: the happy paths, every 400 (a body, a filter, a
     non-numeric id, a bad `force`), 404 and the 409s; `app.ts` mounts the route at `/<section>`.

   Its entry and list-value factories go in `testFixtures.ts`.

4. **For free**: images (`/entries/:id/images`), the last-copy rule (ADR 0005),
   `GET /stats?section=`, categories, collections and tags per section, recent adds (its list sorted by
   `CREATION_DATE`).
   Items in the section's collections (`entryId`) and the global search need its `details`: a schema in
   `EntryDetailsSchema` (`entries/entries.details.type.ts`), its details row in `DETAILS_SELECT`
   (`entries.repository.ts`) and its key in `DETAILS_KEYS` (`entries.service.ts`). The global search also needs its
   list search in `ENTRY_SEARCHES` (`suggest/suggest.service.ts`; the `Record<Section, …>` fails to compile until it
   is there).
5. **Export**: add its block to `GET /export` (`export.repository.ts`, `ExportResponseSchema`, `getExport`), like
   `statues`, and its own fields to `SECTION_FIELDS` in `export.sectionFields.ts` (the readable exports' columns;
   its details relation to `ENTRY_SELECT`, and a new managed list to `loadSection`, the scope filters and the list
   kinds).
6. **Seed**: a page or more of rows in `prisma/seedData/<section>.ts` (written by `prisma/seed.ts`), mirrored in the
   section's `web/src/mocks/mock<Section>Seed.ts`.

## Docker

`Dockerfile` builds two images from one build stage (`node:26-slim`, both run as `node`): `migrate` holds the Prisma
CLI and the migrations and runs `prisma migrate deploy` once; `runtime` (the default) holds `dist/` and production
dependencies and listens on 3000. The root `compose.yaml` starts `init` (makes `data/secrets/postgres-password`
and `data/uploads/` the first time), `db` (postgres:18), then `migrate`, then the api once `migrate` has exited
cleanly, behind the app's Caddy, and keeps `./data` on the host. The api reads the password through
`DATABASE_PASSWORD_FILE`; `migrate` puts it into `DATABASE_URL` in its start command, since the Prisma CLI reads
that variable itself.
