<p align="center">
  <img src="assets/logos/my-collection-hub-logo.png" alt="MyCollectionHub" width="240" />
</p>

<p align="center">
  <strong>Your collections, in your pocket.</strong><br />
  A small, self-hosted app for your Funko Pops, statues, books, films and games, and Lego sets: snap their images,
  keep your lists, and always know which box each one is in.
</p>

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white" />
  <img alt="Fastify" src="https://img.shields.io/badge/Fastify-5-000000?logo=fastify&logoColor=white" />
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-18-4169e1?logo=postgresql&logoColor=white" />
  <img alt="Docker Compose" src="https://img.shields.io/badge/Docker-Compose-2496ed?logo=docker&logoColor=white" />
</p>

<p align="center">
  <img src="docs/screenshots/funko-list.webp" alt="The Funko section's Funkos list: a grid of funko images with search, sort, filters and quick filters" width="900" />
</p>

---

## Contents

- [Why this exists](#why-this-exists)
- [What it does](#what-it-does)
- [A quick tour](#a-quick-tour)
- [Get it running at home](#get-it-running-at-home)
  - [Trust the certificate](#trust-the-certificate-once-per-device)
  - [Sign in with a passkey](#sign-in-with-a-passkey)
  - [Where your data lives](#where-your-data-lives)
  - [Moving an older install to the new names](#moving-an-older-install-to-the-new-names-once)
  - [Using it away from home](#using-it-away-from-home)
- [Try it without a server](#try-it-without-a-server)
- [Run it locally (development)](#run-it-locally-development)
- [How it's built](#how-its-built)
  - [How it works](#how-it-works)
  - [Why no automatic lookup?](#why-no-automatic-lookup)

## Why this exists

Spreadsheets get messy, and collection apps want an account, a subscription, or your data. **MyCollectionHub**
runs on a machine in your house, keeps everything in one folder you can back up, and works great on your phone,
right next to the shelf.

- **Yours, not a cloud's.** No sign-up, no tracking, no outside database of any kind. Your images stay on your
  server.
- **Five sections, one app.** Funko, Statues, Books, Media (films, series, games, music) and Lego, each with its own
  fields, home page and lists.
- **Locked with a passkey.** Face ID, Touch ID or your passkey manager; a long password works too, if you set one.
- **Phone-first, desktop-friendly.** Add one on the go, browse a wide grid at your desk.
- **Built for real shelves.** Tag each copy with the box it lives in, so "where's my Grogu?" (or the Millennium
  Falcon) takes two seconds.

## What it does

|                          |                                                                                                    |
| ------------------------ | -------------------------------------------------------------------------------------------------- |
| 📚 **Five sections**     | Funko, Statues, Books, Media and Lego, each with its own fields, home page, list and settings.     |
| ➕ **Quick to add**      | One form: details and its collections, one tap. Outside Funko only the name is needed.             |
| 🖼️ **Your own images**   | Upload an image and it's stored sharp in three sizes, with a blurred preview while it loads.       |
| 🗂️ **Collections**       | Owned, Wishlist, For sale… per section; an entry can be in several, each copy with its own price.  |
| 🏷️ **Tags**              | Mark where each one is stored ("Box 3", "Display shelf"), plus anything else you like.             |
| 🎬 **Your own lists**    | Categories (themes for Lego), series for funkos and books, makers, scales, platforms and authors.  |
| 🔎 **Search everything** | One box for every section: names, numbers, makers, authors, ISBNs, tags. <kbd>⌘K</kbd> anywhere.   |
| 🎛️ **Filter & sort**     | By each section's own fields (maker, platform, chase…), collection and tag, or no tags, no images. |
| 💾 **Images page**       | See what your images take up, grouped by entry, and spot files nothing uses.                       |
| 📤 **Export**            | Any list, collection, tag or entry of any section (with its images) as a spreadsheet, CSV or JSON. |
| 🌙 **Light & dark**      | Follows your system, with smooth, calm motion that switches off if you prefer reduced motion.      |
| ♿ **Accessible**        | Keyboard and screen-reader friendly, aiming at WCAG 2.2 AA.                                        |
| 🔐 **Passkey sign-in**   | Face ID, Touch ID or any passkey manager, or a long password. Images stay private too.             |

## A quick tour

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/home.webp" alt="The global Home with search everywhere, the five section cards and the recently added entries" /></td>
    <td width="50%"><img src="docs/screenshots/statues-list.webp" alt="The Statues section's Statues list: a grid of statue images with their makers and scales" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Home: every section at a glance, and one search for all of them.</sub></td>
    <td align="center"><sub>Five sections: Funko, Statues, Books, Media and Lego, each with its own list.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/books-home.webp" alt="The Books section's home: its totals, a search of its books, the recently added books, its collections and its categories" /></td>
    <td width="50%"><img src="docs/screenshots/statues-configurations.webp" alt="The Statues section's Configurations page: its preferences and its categories, makers and scales" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Every section has its own home: totals, recent adds, collections.</sub></td>
    <td align="center"><sub>Configurations: where new entries go, and each section's own lists.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/funko-entry.webp" alt="A funko's page with its image gallery, details and collections" /></td>
    <td width="50%"><img src="docs/screenshots/images.webp" alt="The Images page grouped by entry, with image counts and total sizes" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Every entry gets its own page: images, details and the collections it's in.</sub></td>
    <td align="center"><sub>The Images page shows what your images take up, per entry.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/funko-list-dark.webp" alt="The Funko section's Funkos list in dark mode" /></td>
    <td width="50%"><img src="docs/screenshots/lego-list.webp" alt="The Lego section's Sets list: a grid of set images with their numbers and years" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Dark mode, for late-night shelf sorting.</sub></td>
    <td align="center"><sub>Lego sets, books, films and games get their own fields.</sub></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/phone-funko-list.webp" alt="The Funko section's Funkos list on a phone" width="260" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/phone-add.webp" alt="Adding a new funko on a phone" width="260" />
</p>
<p align="center"><sub>On your phone: browse with one thumb, add a new entry in one save.</sub></p>

## Get it running at home

You need a machine that stays on (a mini PC, a NAS, a Raspberry Pi 5) with **Docker** installed.

```bash
git clone https://github.com/MarioWork/my-collection-hub.git
cd my-collection-hub

# Set the address you'll open it at: x-app-address at the top of compose.yaml.
# It must be a name, not an IP address (passkeys refuse IPs), and you pick it once: passkeys are tied to it.

# A password for the database, kept in .env (never committed):
echo "POSTGRES_PASSWORD=$(openssl rand -hex 24)" > .env

# The images folder must belong to the api's user (node, uid 1000), or Docker makes it as root and uploads fail.
# Postgres sets up its own folder.
mkdir -p data/uploads && sudo chown 1000:1000 data/uploads

docker compose up --build -d
```

The database is created on first start, with an **Owned** and a **Wishlist** collection ready to go. Then make your
passkey (below).

### Trust the certificate (once per device)

The app is served over HTTPS by Caddy with its own local certificate. HTTPS is what passkeys and "Add to
Home Screen" need. To stop the browser warning, install Caddy's root certificate on each device:

```bash
docker compose cp web:/data/caddy/pki/authorities/local/root.crt ./my-collection-hub-ca.crt
```

- **iPhone / iPad:** AirDrop or email the file to yourself, open it, then install it in _Settings → Profile
  Downloaded_, and switch it on in _Settings → General → About → Certificate Trust Settings_.
- **Android:** _Settings → Security → Encryption & credentials → Install a certificate → CA certificate_.
- **Mac:** double-click it, then set it to _Always Trust_ in Keychain Access.

Tip: on your phone, use _Add to Home Screen_, and it opens like a regular app.

### Sign in with a passkey

The first start prints a one-time setup link in the log:

```bash
docker compose logs api | grep -A1 'Open this link'
```

Open it, tell the app your name, and save a passkey: your phone or Mac asks for Face ID / Touch ID and keeps it
(Apple Passwords, Bitwarden, Google Password Manager... all work). Nobody can claim the app without that link.

After that, signing in is one button and Face ID. A sign-in lasts 30 days, or 7 days without use. In
_Settings → Security_ you can add a spare passkey (do it: a second device or manager), remove one, or sign out
everywhere.

**Locked out?** On the server:

```bash
docker compose exec api node dist/cli/resetAuth.js
```

It removes every passkey and sign-in (never your collection) and prints a new setup link.

### Where your data lives

Everything is in `./data`. That one folder is your whole collection:

```
data/postgres/         the PostgreSQL database files
data/uploads/entries/  your images, three WebP sizes each
```

**Back it up** while it runs:

```bash
docker compose exec db pg_dump -U collectionhub -Fc collectionhub > backup-$(date +%F).dump
rsync -a data/uploads/ /path/to/backup/uploads/
```

Or grab a copy from inside the app: _Settings → Data_ downloads everything as JSON (a block per section), or every
section's items as one spreadsheet (CSV). Each section's lists, collections, tags and entries export on their own
pages too, as a spreadsheet, CSV or JSON.

### Moving an older install to the new names (once)

Installs from before issue #98 still run under the old Funko names (a `funko` database, `uploads/funkos/`). The new
version starts from an empty `./data`, so the old data is backed up and then wiped. Run these steps in this order
on the server, inside the app's folder:

```bash
# 1. Back up, outside the app's folder, while the old version still runs (its database and user are both funko).
mkdir -p ~/collectionhub-backups
docker compose exec db pg_dump -U funko -Fc funko > ~/collectionhub-backups/before-rename-$(date +%F).dump

# 2. Stop it before pulling: the new compose.yaml names the containers differently and no longer sees these.
docker compose down

# 3. Keep a copy of the whole data folder, then wipe it (the Postgres files belong to the container's user).
sudo tar czf ~/collectionhub-backups/data-before-rename-$(date +%F).tgz data
sudo rm -rf data

# 4. Optional: keep Caddy's certificate, so no device has to trust a new one. Skip this step when the folder is
#    already called my-collection-hub: the volume then keeps its name. Otherwise the old volume is named after
#    the folder (docker volume ls | grep caddy_data); put that name in OLD.
OLD=my-funko-collection_caddy_data
docker volume create my-collection-hub_caddy_data
docker run --rm -v "$OLD":/from -v my-collection-hub_caddy_data:/to alpine cp -a /from/. /to/

# 5. Deploy the new version. The images folder must belong to the api's user (node, uid 1000), or Docker makes it
#    as root and uploads fail; Postgres sets up its own folder.
git pull
mkdir -p data/uploads && sudo chown 1000:1000 data/uploads
docker compose up --build -d

# 6. Make your passkey again, from the setup link.
docker compose logs api | grep -A1 'Open this link'
```

The app address stays the same. The old passkey stops working (its user went with the data): delete it from your
password manager once the new one works. After step 4, `docker compose up` warns that the volume "already exists
but was not created by Docker Compose": that is harmless, it uses it. Skipped step 4? Install the new certificate on each device
([Trust the certificate](#trust-the-certificate-once-per-device)). The example data (`yarn db:seed`) is for local
development only and refuses a production database, so the server starts empty, with Owned and Wishlist in every
section.

### Using it away from home

Don't open a port on your router. Put the server on [Tailscale](https://tailscale.com) instead: only your own
devices can reach it, and the passkey is the second lock. A Tailscale name (`https://collectionhub.<your-tailnet>.ts.net`)
also comes with a real certificate, so no device needs Caddy's certificate installed.

## Try it without a server

Want a look first? The web app can run on built-in sample data, right in your browser:

```bash
cd web
corepack enable && yarn install
yarn dev:big        # http://localhost:5173 with 300 extra sample entries per section
```

Changes live in that browser tab only, so play as much as you like.

## Run it locally (development)

The real thing on your own computer: the API, its database and the web app. It runs on macOS, Linux and Windows.
You need **Node 26** for the api (`web/` is still on 24; fnm switches per folder) and **PostgreSQL 18**, listening on `localhost:5432` with a `collectionhub` user that may create
databases (the tests make their own).

**1. Get Postgres** (once). The easiest way, on any system with Docker:

```bash
docker run -d --name collectionhub-postgres -p 5432:5432 \
  -e POSTGRES_USER=collectionhub -e POSTGRES_PASSWORD=collectionhub -e POSTGRES_DB=collectionhub_dev postgres:18
```

Or install it on the machine itself:

- **macOS:** `brew install postgresql@18 && brew services run postgresql@18`
- **Linux:** your distro's `postgresql` package, or the [official packages](https://www.postgresql.org/download/linux/)
  for version 18
- **Windows:** the installer from [postgresql.org](https://www.postgresql.org/download/windows/)

Then make the app's user and database (on Linux, put `sudo -u postgres` in front of both):

```bash
psql -d postgres -c "create role collectionhub login password 'collectionhub' createdb"
createdb -O collectionhub collectionhub_dev
```

**2. Set up the API and the web app** (once):

```bash
cd api
corepack enable && yarn install
cp .env.example .env     # already points at postgresql://collectionhub:collectionhub@localhost:5432/collectionhub_dev
yarn db:migrate          # creates the tables, with Owned and Wishlist
yarn db:seed             # optional: example entries with placeholder images in every section

cd ../web && yarn install
```

**3. Work on it**, with Postgres started, in two terminals:

```bash
cd api && yarn dev   # the API on http://localhost:3000 (OpenAPI docs at /docs)
cd web && yarn dev   # the app on http://localhost:5173
```

Open http://localhost:5173. The first start prints a setup link in the API terminal, as on the server.

Postgres keeps running until you stop it: `docker stop collectionhub-postgres` / `docker start collectionhub-postgres` with Docker,
`yarn postgres:stop` / `yarn postgres:start` in `api/` with Homebrew (those two scripts are Homebrew only), or your
system's service manager.

Before calling a change done, check that everything is green:

```bash
cd api && yarn typecheck && yarn lint && yarn test        # needs Postgres on
cd web && yarn tsc -b && yarn lint && yarn test && yarn test-e2e
```

The API tests make their own throwaway databases, so they never touch `collectionhub_dev`.

**Set up before issue #98?** Your Postgres still has the old `funko` user and `funko_dev` database.

- **Docker:** the old `funko-postgres` container holds port 5432, and `funko` is its superuser, so it cannot be
  dropped from inside. Remove the whole container (its data is example data), then run the `docker run` in step 1
  again: `docker rm -f funko-postgres`.
- **Installed Postgres:** run the two commands in step 1 as your Postgres superuser (on macOS with Homebrew that is
  your own account, as written; on Linux put `sudo -u postgres` in front). Once nothing uses the old database and
  user, drop any leftover `funko_test_*` databases, then `dropdb funko_dev` and
  `psql -d postgres -c "drop role funko"`, as that same superuser.

Then copy `api/.env.example` to `api/.env` again (or change `DATABASE_URL` in it), and run `yarn db:migrate` and
`yarn db:seed` in `api/`. The old images in `api/data/uploads/funkos/` can be deleted.

## How it's built

```
api/          Fastify 5 + zod + Prisma on PostgreSQL, sharp for images (Node 26, TypeScript)
web/          React 19 + Vite 8 + Tailwind 4 + shadcn/ui (Base UI), React Router data mode
compose.yaml  the home-server deploy: Caddy (HTTPS, serves the app) in front of the API and Postgres
docs/         the glossary, the decisions (adr/), the testing checklist and the screenshots above
assets/       logo and illustrations
```

Developing? Each half has its own guide: [`api/README.md`](api/README.md) and [`web/README.md`](web/README.md).

### How it works

```
your phone or laptop
        │  HTTPS
        ▼
      Caddy ─────────── serves the web app (the screens)
        │
        │  /api and /uploads
        ▼
       API ──────────── Postgres       your entries, collections, items, tags
        └────────────── data/uploads/  your images, three sizes each
```

- **Caddy** is the front door: the only part your devices talk to. It adds HTTPS, which passkeys need.
- **The web app** is what you see. It stores nothing itself: every screen asks the API.
- **The API** checks that you're signed in and that a request makes sense, then reads or saves.
- **Postgres** keeps the lists. **`data/uploads/`** keeps the images.

Searching for "Groot": your phone asks Caddy, Caddy passes it to the API, the API checks your sign-in and asks
Postgres which entries match, in every section, and the web app shows the cards. The images load straight from
`/uploads`.

Inside the API, every request goes down the same three steps:

```
route  ─▶  service  ─▶  repository  ─▶  Postgres
checks the   applies the     the only part that
request      rules           talks to the database (Prisma)
```

On the home server, `docker compose up` starts it in order: Postgres, then `migrate` (sets up or updates the
tables, then stops), then the API, then Caddy. On your computer the Vite dev server plays Caddy's part: it sends
`/api` and `/uploads` to the API on port 3000.

### Why no automatic lookup?

The app never looks anything up on its own, in any section: it runs on your own network, and what you own stays
there.

- **Funko** has never published an API (and its terms forbid apps that talk to its services), the one real catalog
  charges at least $1,200 for access, and product images are Funko's copyright wherever they're hosted.
- **Lego sets, books, films and games** do have databases, but each is an outside service with its own terms and
  limits (most want an account or an API key), every lookup would tell it what you own, and box and cover art
  belongs to its makers.

So entry is manual (outside Funko, only the name is needed) and the images are your own.

---

<p align="center">
  <img src="assets/logos/logo-face.png" alt="" width="48" /><br />
  <sub>A fan-made hobby project. Funko and Pop! are trademarks of Funko, LLC. LEGO is a trademark of the LEGO Group. This project is not affiliated with or endorsed by Funko or the LEGO Group.</sub>
</p>
