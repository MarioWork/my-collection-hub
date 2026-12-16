// Development data. Run with: yarn db:seed
// The example rows live in prisma/seedData/, one file per section; this file only writes them.
import { randomBytes } from 'node:crypto';
import { env } from '../src/config/env.ts';
import type { Prisma } from '../src/generated/prisma/client.ts';
import { clearUploads, generateImage, processImage } from '../src/lib/imageStorage.ts';
import { SECTION_CONDITIONS } from '../src/lib/itemConditions.ts';
import { logger } from '../src/lib/logger.ts';
import { hashPassword } from '../src/lib/passwordHash.ts';
import { prisma } from '../src/lib/prisma.ts';
import {
  BOOKS_SECTION,
  FUNKO_SECTION,
  GAMES_SECTION,
  LEGO_SECTION,
  MEDIA_SECTION,
  STATUES_SECTION,
  type Section,
} from '../src/lib/sections.ts';
import {
  AUTHOR_NAMES,
  BOOK_CATEGORY_NAMES,
  BOOK_ITEMS,
  BOOK_SERIES_NAMES,
  BOOK_TAG_NAMES,
  BOOKS,
} from './seedData/books.ts';
import { FUNKO_CATEGORY_NAMES, FUNKO_ITEMS, FUNKO_SERIES_NAMES, FUNKO_TAG_NAMES, FUNKOS } from './seedData/funko.ts';
import { GAME_GENRE_NAMES, GAME_ITEMS, GAME_TAG_NAMES, GAMES, PLATFORM_NAMES } from './seedData/games.ts';
import { LEGO_ITEMS, LEGO_SETS, LEGO_TAG_NAMES, LEGO_THEME_NAMES } from './seedData/lego.ts';
import { MEDIA_CATEGORY_NAMES, MEDIA_ITEMS, MEDIA_TAG_NAMES, MEDIA_TITLES } from './seedData/media.ts';
import type { SeedImageCount, SeedItem } from './seedData/seedData.type.ts';
import {
  MAKER_NAMES,
  SCALE_NAMES,
  STATUE_CATEGORY_NAMES,
  STATUE_ITEMS,
  STATUE_TAG_NAMES,
  STATUES,
} from './seedData/statues.ts';

type NamedRow = { id: number; name: string };
// An entry the seed made, with how many placeholder images it gets.
type SeededEntry = { id: number; imageCount: number };
// A link to an existing row (a category, a maker...) in a nested create.
type RelationConnect = { connect: { id: number } };
// How a section's entries differ: their default image count.
type SectionEntryOptions = { imageCount?: number };
// What an item may name its entry by: its name, and for a funko whether it is the chase of that name.
type EntryReference = { name: string; isChase?: boolean | undefined };

// Every section's "Owned" (the default) and "Wishlist" come from the migrations: the seed keeps them.
const REFERENCE_COLLECTION_NAMES = ['Owned', 'Wishlist'];
const WEBAUTHN_USER_ID_BYTES = 32;
// The one seeded user signs in with this password until they add a passkey. 22 characters and not on the common list.
const DEV_USERNAME = 'mario';
const DEV_PASSWORD = 'collection-dev-password-123';

const IMAGES_PER_FUNKO = 2;
// An entry of the other sections gets one image unless its seed row says how many (0 for none).
const DEFAULT_IMAGE_COUNT = 1;
const SEED_IMAGE_PX = 900;
const HUE_STEP = 37;
const HUE_MAX = 360;
const SEED_SATURATION = 70;
const SEED_LIGHTNESS = 55;
const NAME_SELECT = { id: true, name: true } as const;
// The seed's dates: one entry a day, back from 30 September 2026, the sections in this order (the mock seed's too).
const SEED_LAST_DATE = Date.UTC(2026, 8, 30, 9, 30);
const DAY_MS = 24 * 60 * 60 * 1000;
const SEED_SECTION_ORDER: Section[] = [
  FUNKO_SECTION,
  STATUES_SECTION,
  MEDIA_SECTION,
  GAMES_SECTION,
  LEGO_SECTION,
  BOOKS_SECTION,
];

if (env.NODE_ENV === 'production') {
  throw new Error('Refusing to seed a production database');
}

// One delete per table, children first, and the uploads folder with them. The user, their sign-in data and the
// reference collections are left alone, so the seed can run again.
await prisma.$transaction([
  prisma.collectionItemTag.deleteMany(),
  prisma.collectionItem.deleteMany(),
  prisma.entryImage.deleteMany(),
  prisma.entry.deleteMany(),
  prisma.series.deleteMany(),
  prisma.maker.deleteMany(),
  prisma.scale.deleteMany(),
  prisma.platform.deleteMany(),
  prisma.author.deleteMany(),
  prisma.collection.deleteMany({ where: { isBuiltIn: false } }),
  prisma.tag.deleteMany(),
  prisma.category.deleteMany(),
]);
await clearUploads();

// A name in the seed data that has no row is a typo there: stop with a clear message, not a foreign-key error.
function idFor(ids: Map<string, number>, kind: string, name: string): number {
  const id = ids.get(name);

  if (id === undefined) throw new Error(`Seed data names an unknown ${kind}: "${name}"`);

  return id;
}

// The same for an optional name: no name, no id.
function optionalIdFor(ids: Map<string, number>, kind: string, name: string | undefined): number | null {
  if (name === undefined) return null;

  return idFor(ids, kind, name);
}

function idsByName(rows: NamedRow[]): Map<string, number> {
  return new Map(rows.map((row) => [row.name, row.id]));
}

async function namedRowsIn(create: () => Promise<NamedRow[]>): Promise<Map<string, number>> {
  return idsByName(await create());
}

function sectionRows(section: Section, names: string[]) {
  return names.map((name) => ({ section, name }));
}

function createCategories(section: Section, names: string[]): Promise<Map<string, number>> {
  return namedRowsIn(() =>
    prisma.category.createManyAndReturn({ data: sectionRows(section, names), select: NAME_SELECT }),
  );
}

function createSeries(section: Section, names: string[]): Promise<Map<string, number>> {
  return namedRowsIn(() =>
    prisma.series.createManyAndReturn({ data: sectionRows(section, names), select: NAME_SELECT }),
  );
}

function createTags(section: Section, names: string[]): Promise<Map<string, number>> {
  return namedRowsIn(() => prisma.tag.createManyAndReturn({ data: sectionRows(section, names), select: NAME_SELECT }));
}

// A section's Owned and Wishlist, by name. Both come from the migrations.
async function referenceCollectionIds(section: Section): Promise<Map<string, number>> {
  const ids = idsByName(await prisma.collection.findMany({ where: { section }, select: NAME_SELECT }));

  for (const name of REFERENCE_COLLECTION_NAMES) {
    if (!ids.has(name)) throw new Error(`The ${section} "${name}" collection is missing: run yarn db:migrate first`);
  }

  return ids;
}

// The key an item finds its entry by: names repeat only between a funko and its chase.
function entryKey({ name, isChase = false }: EntryReference): string {
  return isChase ? `${name} (chase)` : name;
}

// Every entry has at least one copy (ADR 0005): seed data that leaves one without is a mistake there.
function assertEveryEntryHasACopy(section: Section, entryIds: Map<string, number>, items: SeedItem[]): void {
  const named = new Set(items.map((item) => entryKey({ name: item.entry, isChase: item.isChase })));
  const missing = [...entryIds.keys()].filter((key) => !named.has(key));

  if (missing.length > 0) throw new Error(`Seed data leaves ${section} entries with no copy: ${missing.join(', ')}`);
}

// Every copy's condition is one of its section's (issue #100): a box condition on a book is a mistake there.
function assertConditionsFitSection(section: Section, items: SeedItem[]): void {
  const sectionConditions = SECTION_CONDITIONS[section];
  const misfits = items.filter((item) => item.condition !== undefined && !sectionConditions.includes(item.condition));

  if (misfits.length === 0) return;

  const named = misfits.map((item) => `${item.entry} (${item.condition})`).join(', ');

  throw new Error(`Seed data gives ${section} copies another section's condition: ${named}`);
}

// A section's copies, each in its Owned or Wishlist, with its tags looked up by name.
async function createItems(section: Section, items: SeedItem[], entryIds: Map<string, number>): Promise<void> {
  const collectionIds = await referenceCollectionIds(section);
  const tagIds = idsByName(await prisma.tag.findMany({ where: { section }, select: NAME_SELECT }));

  for (const item of items) {
    const itemTagIds = (item.tags ?? []).map((name) => idFor(tagIds, `${section} tag`, name));

    await prisma.collectionItem.create({
      data: {
        collectionId: idFor(collectionIds, 'collection', item.collection),
        entryId: idFor(entryIds, `${section} entry`, entryKey({ name: item.entry, isChase: item.isChase })),
        quantity: item.quantity ?? 1,
        condition: item.condition ?? null,
        purchasePriceCents: item.priceCents ?? null,
        purchasedAt: item.purchasedAt ?? null,
        notes: item.notes ?? null,
        itemTags: { create: itemTagIds.map((tagId) => ({ tagId })) },
      },
    });
  }
}

// A relation to the row with that id, or none.
function connectTo(id: number | null): RelationConnect | undefined {
  if (id === null) return undefined;

  return { connect: { id } };
}

// The day an entry counts as added, counted back from each section's last entry: the sections take turns, one entry
// each a day (Funko, Statues, Media, Games, Lego, Books), so every section's newest entries are the newest overall
// whatever its length, recent adds mix them all, and each section's "date added" sort follows its seed order. Keep in
// step with seedEntryDate() in web/src/mocks/mockStoreUtils.ts.
function seedEntryDate(section: Section, index: number, sectionEntryCount: number): Date {
  const turnsFromEnd = sectionEntryCount - 1 - index;
  const daysBeforeLast = turnsFromEnd * SEED_SECTION_ORDER.length + SEED_SECTION_ORDER.indexOf(section);

  return new Date(SEED_LAST_DATE - daysBeforeLast * DAY_MS);
}

// A section's entries, each inserted with its details row (which a bulk insert cannot do) and its seed date, then
// its copies. Gives back the entries with their image counts, for the images step.
async function createSectionEntries<Seed extends SeedImageCount & EntryReference>(
  section: Section,
  seeds: Seed[],
  entryData: (seed: Seed) => Prisma.EntryCreateInput,
  items: SeedItem[],
  options: SectionEntryOptions = {},
): Promise<SeededEntry[]> {
  const { imageCount = DEFAULT_IMAGE_COUNT } = options;
  const entries: SeededEntry[] = [];
  const entryIds = new Map<string, number>();

  for (const [index, seed] of seeds.entries()) {
    const addedAt = seedEntryDate(section, index, seeds.length);
    const row = await prisma.entry.create({
      data: { ...entryData(seed), createdAt: addedAt, updatedAt: addedAt },
      select: NAME_SELECT,
    });

    entries.push({ id: row.id, imageCount: seed.imageCount ?? imageCount });
    entryIds.set(entryKey(seed), row.id);
  }

  assertEveryEntryHasACopy(section, entryIds, items);
  assertConditionsFitSection(section, items);
  await createItems(section, items, entryIds);

  return entries;
}

// ---- Funko ----

const funkoCategoryIds = await createCategories(FUNKO_SECTION, FUNKO_CATEGORY_NAMES);
const funkoSeriesIds = await createSeries(FUNKO_SECTION, FUNKO_SERIES_NAMES);

await createTags(FUNKO_SECTION, FUNKO_TAG_NAMES);

const funkoEntries = await createSectionEntries(
  FUNKO_SECTION,
  FUNKOS,
  (funko) => ({
    section: FUNKO_SECTION,
    name: funko.name,
    category: connectTo(idFor(funkoCategoryIds, 'category', funko.category)),
    funkoDetails: {
      create: {
        number: funko.number,
        series: { connect: { id: idFor(funkoSeriesIds, 'series', funko.series) } },
        type: funko.type ?? 'POP',
        isChase: funko.isChase ?? false,
        exclusive: funko.exclusive ?? '',
        barcode: funko.barcode ?? null,
      },
    },
  }),
  FUNKO_ITEMS,
  { imageCount: IMAGES_PER_FUNKO },
);

// ---- The user ----

// With nobody set up yet (no user, or a user row with no way to sign in after `yarn auth:reset`), the seed makes
// the user sign in with DEV_PASSWORD, so the app counts as set up. A user who can already sign in is left alone.
const devSignIn = { name: 'Mario', username: DEV_USERNAME, passwordHash: await hashPassword(DEV_PASSWORD) };
const existingUser = await prisma.user.findFirst({
  orderBy: { id: 'asc' },
  select: { id: true, passwordHash: true, _count: { select: { passkeys: true } } },
});
const canSignIn = existingUser !== null && (existingUser.passwordHash !== null || existingUser._count.passkeys > 0);

if (existingUser === null) {
  await prisma.user.create({
    data: { ...devSignIn, webauthnUserId: randomBytes(WEBAUTHN_USER_ID_BYTES).toString('base64url') },
    select: { id: true },
  });
} else if (!canSignIn) {
  await prisma.user.update({ where: { id: existingUser.id }, data: devSignIn, select: { id: true } });
}

// ---- Statues ----

const statueCategoryIds = await createCategories(STATUES_SECTION, STATUE_CATEGORY_NAMES);
const makerIds = await namedRowsIn(() =>
  prisma.maker.createManyAndReturn({ data: sectionRows(STATUES_SECTION, MAKER_NAMES), select: NAME_SELECT }),
);
const scaleIds = await namedRowsIn(() =>
  prisma.scale.createManyAndReturn({ data: sectionRows(STATUES_SECTION, SCALE_NAMES), select: NAME_SELECT }),
);

await createTags(STATUES_SECTION, STATUE_TAG_NAMES);

const statueEntries = await createSectionEntries(
  STATUES_SECTION,
  STATUES,
  (statue) => ({
    section: STATUES_SECTION,
    name: statue.name,
    category: connectTo(optionalIdFor(statueCategoryIds, 'statue category', statue.category)),
    statueDetails: {
      create: {
        maker: connectTo(optionalIdFor(makerIds, 'maker', statue.maker)),
        scale: connectTo(optionalIdFor(scaleIds, 'scale', statue.scale)),
      },
    },
  }),
  STATUE_ITEMS,
);

// ---- Media ----

const mediaCategoryIds = await createCategories(MEDIA_SECTION, MEDIA_CATEGORY_NAMES);

await createTags(MEDIA_SECTION, MEDIA_TAG_NAMES);

const mediaEntries = await createSectionEntries(
  MEDIA_SECTION,
  MEDIA_TITLES,
  (title) => ({
    section: MEDIA_SECTION,
    name: title.name,
    category: connectTo(optionalIdFor(mediaCategoryIds, 'media category', title.category)),
    mediaDetails: {
      create: {
        type: title.type ?? null,
        format: title.format ?? null,
        year: title.year ?? null,
      },
    },
  }),
  MEDIA_ITEMS,
);

// ---- Games ----

const gameGenreIds = await createCategories(GAMES_SECTION, GAME_GENRE_NAMES);
const platformIds = await namedRowsIn(() =>
  prisma.platform.createManyAndReturn({ data: sectionRows(GAMES_SECTION, PLATFORM_NAMES), select: NAME_SELECT }),
);

await createTags(GAMES_SECTION, GAME_TAG_NAMES);

const gameEntries = await createSectionEntries(
  GAMES_SECTION,
  GAMES,
  (game) => ({
    section: GAMES_SECTION,
    name: game.name,
    category: connectTo(optionalIdFor(gameGenreIds, 'game genre', game.genre)),
    gameDetails: {
      create: {
        platform: connectTo(optionalIdFor(platformIds, 'platform', game.platform)),
        format: game.format ?? null,
        year: game.year ?? null,
      },
    },
  }),
  GAME_ITEMS,
);

// ---- Lego ----

const legoThemeIds = await createCategories(LEGO_SECTION, LEGO_THEME_NAMES);

await createTags(LEGO_SECTION, LEGO_TAG_NAMES);

const legoEntries = await createSectionEntries(
  LEGO_SECTION,
  LEGO_SETS,
  (legoSet) => ({
    section: LEGO_SECTION,
    name: legoSet.name,
    category: connectTo(optionalIdFor(legoThemeIds, 'lego theme', legoSet.theme)),
    legoDetails: {
      create: {
        setNumber: legoSet.setNumber ?? null,
        pieceCount: legoSet.pieceCount ?? null,
        year: legoSet.year ?? null,
      },
    },
  }),
  LEGO_ITEMS,
);

// ---- Books ----

const bookCategoryIds = await createCategories(BOOKS_SECTION, BOOK_CATEGORY_NAMES);
const authorIds = await namedRowsIn(() =>
  prisma.author.createManyAndReturn({ data: sectionRows(BOOKS_SECTION, AUTHOR_NAMES), select: NAME_SELECT }),
);
const bookSeriesIds = await createSeries(BOOKS_SECTION, BOOK_SERIES_NAMES);

await createTags(BOOKS_SECTION, BOOK_TAG_NAMES);

const bookEntries = await createSectionEntries(
  BOOKS_SECTION,
  BOOKS,
  (book) => ({
    section: BOOKS_SECTION,
    name: book.name,
    category: connectTo(optionalIdFor(bookCategoryIds, 'book category', book.category)),
    bookDetails: {
      create: {
        author: connectTo(optionalIdFor(authorIds, 'author', book.author)),
        series: connectTo(optionalIdFor(bookSeriesIds, 'book series', book.series)),
        isbn: book.isbn ?? null,
        format: book.format ?? null,
        volumeNumber: book.volumeNumber ?? null,
      },
    },
  }),
  BOOK_ITEMS,
);

// ---- Images ----

// Solid-colour placeholders through the real pipeline, so dev lists have thumbnails of the right shape.
function seedImage(hue: number): Promise<Buffer> {
  return generateImage({
    width: SEED_IMAGE_PX,
    height: SEED_IMAGE_PX,
    background: `hsl(${hue}, ${SEED_SATURATION}%, ${SEED_LIGHTNESS}%)`,
  });
}

// Each entry's images spread evenly round the colour wheel from its own starting hue, so no two are the same.
async function createImages(entry: SeededEntry, entryIndex: number): Promise<void> {
  for (let position = 0; position < entry.imageCount; position += 1) {
    const hue = (entryIndex * HUE_STEP + position * (HUE_MAX / entry.imageCount)) % HUE_MAX;
    const stored = await processImage(entry.id, await seedImage(hue));

    await prisma.entryImage.create({ data: { entryId: entry.id, position, ...stored } });
  }
}

const allEntries = [...funkoEntries, ...statueEntries, ...mediaEntries, ...gameEntries, ...legoEntries, ...bookEntries];

for (const [index, entry] of allEntries.entries()) {
  await createImages(entry, index);
}

logger.info(
  {
    funkos: FUNKOS.length,
    statues: STATUES.length,
    mediaTitles: MEDIA_TITLES.length,
    games: GAMES.length,
    legoSets: LEGO_SETS.length,
    books: BOOKS.length,
    items:
      FUNKO_ITEMS.length +
      STATUE_ITEMS.length +
      MEDIA_ITEMS.length +
      GAME_ITEMS.length +
      LEGO_ITEMS.length +
      BOOK_ITEMS.length,
    images: allEntries.reduce((total, entry) => total + entry.imageCount, 0),
  },
  'seeded',
);

await prisma.$disconnect();
