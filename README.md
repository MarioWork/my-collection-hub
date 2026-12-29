<p align="center">
  <img src="assets/logos/my-collection-hub-logo.png" alt="MyCollectionHub" width="240" />
</p>

<p align="center">
  <strong>Your collections, in your pocket.</strong><br />
  A small, self-hosted app for your Funko Pops, statues, books, films and games, and Lego sets: snap their images,
  keep your lists, and always know which box each one is in.
</p>

<p align="center">
  <a href="https://mariowork.github.io/my-collection-hub/"><strong>Try the live demo</strong></a><br />
  Sample data in your browser. Nothing you change is saved.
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
  - [Open it through your home server's Caddy](#open-it-through-your-home-servers-caddy)
  - [Sign in with a passkey](#sign-in-with-a-passkey)
  - [Where your data lives](#where-your-data-lives)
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
| 📚 **Six sections**      | Funko, Statues, Books, Media, Games and Lego, each with its own fields, home page and list.        |
| ➕ **Quick to add**      | One form: details and its collections, one tap. Outside Funko only the name is needed.             |
| 🖼️ **Your own images**   | Upload images or take them with the camera; each is stored sharp in three sizes, blurred on load.  |
| 🗂️ **Collections**       | Owned, Wishlist, For sale… per section; an entry can be in several, each copy with its own price.  |
| 🏷️ **Tags**              | Mark where each one is stored ("Box 3", "Display shelf"), plus anything else you like.             |
| 🎬 **Your own lists**    | Categories (themes for Lego), series for funkos and books, makers, scales, platforms and authors.  |
| 🔎 **Search everything** | One box for every section: names, numbers, barcodes, authors, ISBNs, tags. <kbd>⌘K</kbd> anywhere. |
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

You need a machine that stays on (a mini PC, a NAS, a Raspberry Pi 5) with **Docker**, and a **Caddy** in front
of your apps that already does HTTPS for a domain of yours (for example a DuckDNS name with a wildcard certificate).
Passkeys, the camera and "Add to Home Screen" all need HTTPS, and that Caddy gives it.

```bash
git clone https://github.com/MarioWork/my-collection-hub.git
cd my-collection-hub

# Set the address you'll open it at: x-app-address at the top of compose.yaml.
# It must be a name, not an IP address (passkeys refuse IPs), and you pick it once: passkeys are tied to it.

docker compose up --build -d
```

Nothing else to prepare. The first start makes a random database password (kept in `data/secrets/`), the images
folder, and the database, with an **Owned** and a **Wishlist** collection in every section.

No port is opened on the machine: your Caddy reaches the app over Docker's network (next step).

### Open it through your home server's Caddy

In your Caddy's `compose.yml`, join this app's network:

```yaml
services:
  caddy:
    networks: [collectionhub] # plus the ones it already has

networks:
  collectionhub:
    name: my-collection-hub_default
    external: true
```

In its `Caddyfile`, send the app's address to the web container:

```caddyfile
@collection host collection-hub.v-home-server.duckdns.org
handle @collection {
	reverse_proxy my-collection-hub-web:80
}
```

Start this app first (Docker makes its network), then restart Caddy: `docker compose up -d` in Caddy's folder.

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
data/secrets/          the database password, made on the first start
```

**Back it up** while it runs:

```bash
docker compose exec db pg_dump -U collectionhub -Fc collectionhub > backup-$(date +%F).dump
rsync -a data/uploads/ /path/to/backup/uploads/
```

Or grab a copy from inside the app: _Settings → Data_ downloads everything as JSON (a block per section), or every
section's items as one spreadsheet (CSV). Each section's lists, collections, tags and entries export on their own
pages too, as a spreadsheet, CSV or JSON.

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

## How it's built

```
api/          Fastify 5 + zod + Prisma on PostgreSQL, sharp for images (Node 26, TypeScript)
web/          React 19 + Vite 8 + Tailwind 4 + shadcn/ui (Base UI), React Router data mode
compose.yaml  the home-server deploy: the app's Caddy (serves the app) in front of the API and Postgres
docs/         the glossary, the decisions (adr/), the testing checklist and the screenshots above
assets/       logo and illustrations
```

Developing? Each half has its own guide: [`api/README.md`](api/README.md) and [`web/README.md`](web/README.md).

### How it works

```
your phone or laptop
        │  HTTPS
        ▼
 home server's Caddy ── the name and the certificate, for every app on the server
        │
        ▼
   the app's Caddy ──── serves the web app (the screens)
        │
        │  /api and /uploads
        ▼
       API ──────────── Postgres       your entries, collections, items, tags
        └────────────── data/uploads/  your images, three sizes each
```

- **The home server's Caddy** is the front door, shared by every app on the server: it gives the app its name
  and HTTPS, which passkeys need.
- **The app's Caddy** is this app's own door behind it: it hands out the screens, sends `/api` and `/uploads` on
  to the API, and adds the app's safety rules (which scripts may run, who may use the camera).
- **The web app** is what you see. It stores nothing itself: every screen asks the API.
- **The API** checks that you're signed in and that a request makes sense, then reads or saves.
- **Postgres** keeps the lists. **`data/uploads/`** keeps the images.

Searching for "Groot": your phone asks the home server's Caddy, which passes it through the app's Caddy to the API; the API checks your sign-in and asks
Postgres which entries match, in every section, and the web app shows the cards. The images load straight from
`/uploads`.

Inside the API, every request goes down the same three steps:

```
route  ─▶  service  ─▶  repository  ─▶  Postgres
checks the   applies the     the only part that
request      rules           talks to the database (Prisma)
```

On the home server, `docker compose up` starts it in order: `init` (makes the database password and the images
folder the first time, then stops), Postgres, then `migrate` (sets up or updates the tables, then stops), then the
API, then the app's Caddy. On your computer the Vite dev server plays Caddy's part: it sends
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

## License

[MIT](LICENSE)

<p align="center">
  <img src="assets/logos/logo-face.png" alt="" width="48" /><br />
  <sub>A fan-made hobby project. Funko and Pop! are trademarks of Funko, LLC. LEGO is a trademark of the LEGO Group. This project is not affiliated with or endorsed by Funko or the LEGO Group.</sub>
</p>
