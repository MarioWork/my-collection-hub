// Development data. Run with: yarn db:seed
import { randomBytes } from 'node:crypto';
import { env } from '../src/config/env.ts';
import { clearUploads, generateImage, processImage } from '../src/lib/imageStorage.ts';
import { logger } from '../src/lib/logger.ts';
import { hashPassword } from '../src/lib/passwordHash.ts';
import { prisma } from '../src/lib/prisma.ts';
import type { BookFormat } from '../src/modules/books/books.type.ts';
import type { ItemCondition } from '../src/modules/collections/collections.type.ts';
import type { FunkoType } from '../src/modules/funkos/funkos.type.ts';
import { BOOKS_SECTION, FUNKO_SECTION, LEGO_SECTION, MEDIA_SECTION, STATUES_SECTION } from '../src/lib/sections.ts';
import type { MediaFormat, MediaType } from '../src/modules/media/media.type.ts';

type SeedFunko = {
  name: string;
  number: string;
  category: string;
  series: string;
  type?: FunkoType;
  isChase?: boolean;
  exclusive?: string;
};
type SeedItem = {
  funko: string;
  collection: string;
  quantity?: number;
  condition?: ItemCondition;
  priceCents?: number;
  purchasedAt?: string;
  tags?: string[];
  notes?: string;
};

const CATEGORY_NAMES = ['Pop! Marvel', 'Pop! Television', 'Pop! Star Wars', 'Pop! Animation', 'Pop! Games'];
// Every funko has one. Mirrors web/src/mocks/mockSeed.ts, in the same order.
const SERIES_NAMES = [
  'Daredevil: Born Again',
  'The Mandalorian',
  'Stranger Things',
  'Spider-Man',
  'Iron Man',
  'Captain America',
  'Deadpool',
  'Avengers: Infinity War',
  'Guardians of the Galaxy',
  'Breaking Bad',
  'Star Wars',
  'Star Wars: The Clone Wars',
  'Dragon Ball Z',
  'Naruto Shippuden',
  'One Piece',
  'Demon Slayer',
  'Rick and Morty',
  'The Legend of Zelda',
  'Super Mario',
  'Pokémon',
  'Halo',
  'God of War',
  'Bluey',
  'Wednesday',
  'My Neighbor Totoro',
];
// Every section's "Owned" (the default) and "Wishlist" come from the migrations: the seed keeps them. The example
// data is all Funko.
const REFERENCE_COLLECTION_NAMES = ['Owned', 'Wishlist'];
const WEBAUTHN_USER_ID_BYTES = 32;
const TAG_NAMES = ['Box 1', 'Box 2', 'Display shelf'];
// The one seeded user signs in with this password until they add a passkey. 22 characters and not on the common list.
const DEV_USERNAME = 'mario';
const DEV_PASSWORD = 'funko-dev-password-123';

// Example catalog rows; numbers are illustrative, not a price guide.
const FUNKOS: SeedFunko[] = [
  { name: 'Spider-Man', number: '03', category: 'Pop! Marvel', series: 'Spider-Man' },
  { name: 'Iron Man', number: '04', category: 'Pop! Marvel', series: 'Iron Man' },
  { name: 'Captain America', number: '06', category: 'Pop! Marvel', series: 'Captain America' },
  { name: 'Deadpool', number: '20', category: 'Pop! Marvel', series: 'Deadpool' },
  { name: 'Thanos', number: '78', category: 'Pop! Marvel', series: 'Avengers: Infinity War' },
  { name: 'Thanos', number: '78', category: 'Pop! Marvel', series: 'Avengers: Infinity War', isChase: true },
  { name: 'Groot', number: '1203', category: 'Pop! Marvel', series: 'Guardians of the Galaxy' },
  {
    name: 'Spider-Man (Integrated Suit)',
    number: '913',
    category: 'Pop! Marvel',
    series: 'Spider-Man',
    exclusive: 'Walmart',
  },
  { name: 'Daredevil', number: '1406', category: 'Pop! Marvel', series: 'Daredevil: Born Again' },
  { name: 'Kingpin', number: '1408', category: 'Pop! Marvel', series: 'Daredevil: Born Again' },
  { name: 'Eleven', number: '421', category: 'Pop! Television', series: 'Stranger Things' },
  { name: 'Eddie Munson', number: '1250', category: 'Pop! Television', series: 'Stranger Things' },
  { name: 'Dustin', number: '424', category: 'Pop! Television', series: 'Stranger Things' },
  { name: 'Vecna', number: '1312', category: 'Pop! Television', series: 'Stranger Things' },
  { name: 'Walter White', number: '162', category: 'Pop! Television', series: 'Breaking Bad' },
  { name: 'Darth Vader', number: '01', category: 'Pop! Star Wars', series: 'Star Wars' },
  { name: 'Boba Fett', number: '08', category: 'Pop! Star Wars', series: 'Star Wars' },
  { name: 'Grogu', number: '368', category: 'Pop! Star Wars', series: 'The Mandalorian' },
  { name: 'The Mandalorian', number: '345', category: 'Pop! Star Wars', series: 'The Mandalorian' },
  { name: 'Ahsoka Tano', number: '464', category: 'Pop! Star Wars', series: 'Star Wars: The Clone Wars' },
  { name: 'Darth Maul', number: '09', category: 'Pop! Star Wars', series: 'Star Wars', exclusive: 'SDCC 2024' },
  { name: 'Goku', number: '09', category: 'Pop! Animation', series: 'Dragon Ball Z' },
  { name: 'Super Saiyan Goku', number: '14', category: 'Pop! Animation', series: 'Dragon Ball Z' },
  { name: 'Naruto', number: '71', category: 'Pop! Animation', series: 'Naruto Shippuden' },
  { name: 'Luffy', number: '98', category: 'Pop! Animation', series: 'One Piece' },
  { name: 'Tanjiro', number: '867', category: 'Pop! Animation', series: 'Demon Slayer' },
  {
    name: 'Rick and Morty on Spaceship',
    number: '32',
    category: 'Pop! Animation',
    series: 'Rick and Morty',
    type: 'POP_RIDES',
  },
  { name: 'Link', number: '1026', category: 'Pop! Games', series: 'The Legend of Zelda' },
  { name: 'Mario', number: '09', category: 'Pop! Games', series: 'Super Mario' },
  { name: 'Pikachu', number: '353', category: 'Pop! Games', series: 'Pokémon' },
  { name: 'Master Chief', number: '07', category: 'Pop! Games', series: 'Halo' },
  { name: 'Kratos', number: '25', category: 'Pop! Games', series: 'God of War', type: 'POP_DELUXE' },
];

const ITEMS: SeedItem[] = [
  {
    funko: 'Spider-Man',
    collection: 'Owned',
    condition: 'MINT_IN_BOX',
    priceCents: 1499,
    purchasedAt: '2024-03-02',
    tags: ['Display shelf'],
  },
  {
    funko: 'Iron Man',
    collection: 'Owned',
    condition: 'MINT_IN_BOX',
    priceCents: 1299,
    purchasedAt: '2024-03-02',
    tags: ['Box 1'],
  },
  {
    funko: 'Deadpool',
    collection: 'Owned',
    quantity: 2,
    condition: 'MINT_IN_BOX',
    priceCents: 1599,
    purchasedAt: '2024-05-18',
    tags: ['Box 1'],
  },
  {
    funko: 'Thanos',
    collection: 'Owned',
    condition: 'OUT_OF_BOX',
    priceCents: 999,
    purchasedAt: '2023-11-11',
    tags: ['Display shelf'],
    notes: 'Box recycled',
  },
  {
    funko: 'Eleven',
    collection: 'Owned',
    condition: 'MINT_IN_BOX',
    priceCents: 1499,
    purchasedAt: '2024-07-20',
    tags: ['Box 2'],
  },
  {
    funko: 'Eddie Munson',
    collection: 'Owned',
    condition: 'MINT_IN_BOX',
    priceCents: 1799,
    purchasedAt: '2024-07-20',
    tags: ['Box 2'],
  },
  {
    funko: 'Darth Vader',
    collection: 'Owned',
    condition: 'BOX_DAMAGED',
    priceCents: 899,
    purchasedAt: '2022-12-24',
    tags: ['Box 1'],
    notes: 'Corner dent',
  },
  {
    funko: 'Grogu',
    collection: 'Owned',
    condition: 'MINT_IN_BOX',
    priceCents: 1499,
    purchasedAt: '2023-06-01',
    tags: ['Display shelf'],
  },
  {
    funko: 'The Mandalorian',
    collection: 'Owned',
    condition: 'MINT_IN_BOX',
    priceCents: 1499,
    purchasedAt: '2023-06-01',
    tags: ['Display shelf'],
  },
  {
    funko: 'Goku',
    collection: 'Owned',
    condition: 'MINT_IN_BOX',
    priceCents: 1399,
    purchasedAt: '2024-01-15',
    tags: ['Box 2'],
  },
  {
    funko: 'Naruto',
    collection: 'Owned',
    condition: 'MINT_IN_BOX',
    priceCents: 1399,
    purchasedAt: '2024-01-15',
    tags: ['Box 2'],
  },
  {
    funko: 'Link',
    collection: 'Owned',
    condition: 'MINT_IN_BOX',
    priceCents: 1599,
    purchasedAt: '2024-09-09',
    tags: ['Display shelf'],
  },
  {
    funko: 'Pikachu',
    collection: 'Owned',
    condition: 'MINT_IN_BOX',
    priceCents: 1299,
    purchasedAt: '2024-09-09',
    tags: ['Box 1'],
  },
  {
    funko: 'Kratos',
    collection: 'Owned',
    condition: 'MINT_IN_BOX',
    priceCents: 2499,
    purchasedAt: '2025-02-14',
    tags: ['Display shelf'],
  },
  {
    funko: 'Rick and Morty on Spaceship',
    collection: 'Owned',
    condition: 'MINT_IN_BOX',
    priceCents: 2999,
    purchasedAt: '2025-02-14',
    tags: ['Box 2'],
  },
  { funko: 'Vecna', collection: 'Wishlist' },
  { funko: 'Ahsoka Tano', collection: 'Wishlist' },
  { funko: 'Luffy', collection: 'Wishlist' },
  { funko: 'Master Chief', collection: 'Wishlist' },
  { funko: 'Groot', collection: 'Wishlist', notes: 'Wait for a sale' },
];

const IMAGES_PER_FUNKO = 2;
const SEED_IMAGE_PX = 900;
const HUE_STEP = 37;
const HUE_MAX = 360;
const SEED_SATURATION = 70;
const SEED_LIGHTNESS = 55;

if (env.NODE_ENV === 'production') {
  throw new Error('Refusing to seed a production database');
}

// One delete per table, children first, and the uploads folder with them. The user, their sign-in data and the
// reference collections are left alone.
await prisma.$transaction([
  prisma.collectionItemTag.deleteMany(),
  prisma.collectionItem.deleteMany(),
  prisma.entryImage.deleteMany(),
  prisma.entry.deleteMany(),
  prisma.series.deleteMany(),
  prisma.collection.deleteMany({ where: { name: { notIn: REFERENCE_COLLECTION_NAMES } } }),
  prisma.tag.deleteMany(),
  prisma.category.deleteMany(),
]);
await clearUploads();

const NAME_SELECT = { id: true, name: true } as const;

// A name in the seed lists above that has no row is a typo there: stop with a clear message, not a foreign-key error.
function idFor(ids: Map<string, number>, kind: string, name: string): number {
  const id = ids.get(name);

  if (id === undefined) throw new Error(`Seed data names an unknown ${kind}: "${name}"`);

  return id;
}

const categoryRows = await prisma.category.createManyAndReturn({
  data: CATEGORY_NAMES.map((name) => ({ section: FUNKO_SECTION, name })),
  select: NAME_SELECT,
});
const categoryIds = new Map(categoryRows.map((row) => [row.name, row.id]));

const seriesRows = await prisma.series.createManyAndReturn({
  data: SERIES_NAMES.map((name) => ({ section: FUNKO_SECTION, name })),
  select: NAME_SELECT,
});
const seriesIds = new Map(seriesRows.map((row) => [row.name, row.id]));

// A funko: an entry of the Funko section and its details, with its category and series looked up by name.
function funkoEntryOf(funko: SeedFunko) {
  return {
    section: FUNKO_SECTION,
    name: funko.name,
    categoryId: idFor(categoryIds, 'category', funko.category),
    funkoDetails: {
      create: {
        number: funko.number,
        seriesId: idFor(seriesIds, 'series', funko.series),
        type: funko.type ?? 'POP',
        isChase: funko.isChase ?? false,
        exclusive: funko.exclusive ?? '',
      },
    },
  } as const;
}

// One insert per funko: an entry and its details row go in together, which a bulk insert cannot do.
const funkoRows: { id: number; name: string; isChase: boolean }[] = [];

for (const funko of FUNKOS) {
  const row = await prisma.entry.create({ data: funkoEntryOf(funko), select: { id: true, name: true } });

  funkoRows.push({ ...row, isChase: funko.isChase ?? false });
}

// Items reference the regular (non-chase) figure by name.
const funkoIds = new Map(funkoRows.filter((row) => !row.isChase).map((row) => [row.name, row.id]));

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

const collectionRows = await prisma.collection.findMany({ where: { section: FUNKO_SECTION }, select: NAME_SELECT });
const collectionIds = new Map(collectionRows.map((row) => [row.name, row.id]));

for (const name of REFERENCE_COLLECTION_NAMES) {
  if (!collectionIds.has(name)) throw new Error(`The "${name}" collection is missing: run yarn db:migrate first`);
}

const tagRows = await prisma.tag.createManyAndReturn({
  data: TAG_NAMES.map((name) => ({ section: FUNKO_SECTION, name })),
  select: NAME_SELECT,
});
const tagIds = new Map(tagRows.map((row) => [row.name, row.id]));

for (const item of ITEMS) {
  const itemTagIds = (item.tags ?? []).map((name) => idFor(tagIds, 'tag', name));

  await prisma.collectionItem.create({
    data: {
      collectionId: idFor(collectionIds, 'collection', item.collection),
      entryId: idFor(funkoIds, 'funko', item.funko),
      quantity: item.quantity ?? 1,
      condition: item.condition ?? null,
      purchasePriceCents: item.priceCents ?? null,
      purchasedAt: item.purchasedAt ?? null,
      notes: item.notes ?? null,
      itemTags: { create: itemTagIds.map((tagId) => ({ tagId })) },
    },
  });
}

// The Statues section: its own category, makers and scales, a few statues, and one of them in its Owned. Mirrors the
// statues in web/src/mocks/mockSeed.ts.
const STATUE_CATEGORY_NAMES = ['Marvel', 'DC'];
const MAKER_NAMES = ['Sideshow', 'Prime 1 Studio', 'Iron Studios'];
const SCALE_NAMES = ['1:4', '1:6', '1:10'];

type SeedStatue = { name: string; category?: string; maker?: string; scale?: string; isOwned?: boolean };

const STATUES: SeedStatue[] = [
  { name: 'Iron Man Mark III', category: 'Marvel', maker: 'Sideshow', scale: '1:4', isOwned: true },
  { name: 'Batman Hush', category: 'DC', maker: 'Prime 1 Studio', scale: '1:4' },
  { name: 'Groot', category: 'Marvel', maker: 'Iron Studios', scale: '1:10' },
];

async function namedRowsIn(create: () => Promise<{ id: number; name: string }[]>): Promise<Map<string, number>> {
  const rows = await create();

  return new Map(rows.map((row) => [row.name, row.id]));
}

const statueCategoryIds = await namedRowsIn(() =>
  prisma.category.createManyAndReturn({
    data: STATUE_CATEGORY_NAMES.map((name) => ({ section: STATUES_SECTION, name })),
    select: NAME_SELECT,
  }),
);
const makerIds = await namedRowsIn(() =>
  prisma.maker.createManyAndReturn({
    data: MAKER_NAMES.map((name) => ({ section: STATUES_SECTION, name })),
    select: NAME_SELECT,
  }),
);
const scaleIds = await namedRowsIn(() =>
  prisma.scale.createManyAndReturn({
    data: SCALE_NAMES.map((name) => ({ section: STATUES_SECTION, name })),
    select: NAME_SELECT,
  }),
);
const statuesOwned = await prisma.collection.findFirst({
  where: { section: STATUES_SECTION, isDefault: true },
  select: NAME_SELECT,
});

if (!statuesOwned) throw new Error('The Statues "Owned" collection is missing: run yarn db:migrate first');

for (const statue of STATUES) {
  const created = await prisma.entry.create({
    data: {
      section: STATUES_SECTION,
      name: statue.name,
      categoryId: statue.category ? idFor(statueCategoryIds, 'statue category', statue.category) : null,
      statueDetails: {
        create: {
          makerId: statue.maker ? idFor(makerIds, 'maker', statue.maker) : null,
          scaleId: statue.scale ? idFor(scaleIds, 'scale', statue.scale) : null,
        },
      },
    },
    select: NAME_SELECT,
  });

  if (statue.isOwned)
    await prisma.collectionItem.create({ data: { collectionId: statuesOwned.id, entryId: created.id } });
}

// The Media section: its own categories and platforms, a few titles, and one of them in its Owned. Mirrors
// web/src/mocks/mockMediaSeed.ts.
const MEDIA_CATEGORY_NAMES = ['Sci-fi', 'Adventure'];
const PLATFORM_NAMES = ['PlayStation 5', 'Switch'];

type SeedMediaTitle = {
  name: string;
  category?: string;
  type?: MediaType;
  format?: MediaFormat;
  platform?: string;
  year?: number;
  isOwned?: boolean;
};

const MEDIA_TITLES: SeedMediaTitle[] = [
  { name: 'Alien', category: 'Sci-fi', type: 'MOVIE', format: 'UHD_4K', year: 1979, isOwned: true },
  {
    name: 'The Legend of Zelda: Tears of the Kingdom',
    category: 'Adventure',
    type: 'GAME',
    format: 'CARTRIDGE',
    platform: 'Switch',
    year: 2023,
  },
  { name: 'Abbey Road', type: 'MUSIC', format: 'VINYL', year: 1969 },
  // No year: the year sort puts it last both ways.
  { name: 'Spirited Away', type: 'MOVIE', format: 'BLU_RAY' },
];

const mediaCategoryIds = await namedRowsIn(() =>
  prisma.category.createManyAndReturn({
    data: MEDIA_CATEGORY_NAMES.map((name) => ({ section: MEDIA_SECTION, name })),
    select: NAME_SELECT,
  }),
);
const platformIds = await namedRowsIn(() =>
  prisma.platform.createManyAndReturn({
    data: PLATFORM_NAMES.map((name) => ({ section: MEDIA_SECTION, name })),
    select: NAME_SELECT,
  }),
);
const mediaOwned = await prisma.collection.findFirst({
  where: { section: MEDIA_SECTION, isDefault: true },
  select: NAME_SELECT,
});

if (!mediaOwned) throw new Error('The Media "Owned" collection is missing: run yarn db:migrate first');

for (const title of MEDIA_TITLES) {
  const created = await prisma.entry.create({
    data: {
      section: MEDIA_SECTION,
      name: title.name,
      categoryId: title.category ? idFor(mediaCategoryIds, 'media category', title.category) : null,
      mediaDetails: {
        create: {
          type: title.type ?? null,
          format: title.format ?? null,
          platformId: title.platform ? idFor(platformIds, 'platform', title.platform) : null,
          year: title.year ?? null,
        },
      },
    },
    select: NAME_SELECT,
  });

  if (title.isOwned) await prisma.collectionItem.create({ data: { collectionId: mediaOwned.id, entryId: created.id } });
}

// The Lego section: its themes (categories), a few sets, and one of them in its Owned. Mirrors
// web/src/mocks/mockLegoSeed.ts.
const LEGO_THEME_NAMES = ['Star Wars', 'Icons', 'Botanicals'];

type SeedLegoSet = {
  name: string;
  theme?: string;
  setNumber?: string;
  pieceCount?: number;
  year?: number;
  isOwned?: boolean;
};

const LEGO_SETS: SeedLegoSet[] = [
  { name: 'Millennium Falcon', theme: 'Star Wars', setNumber: '75192', pieceCount: 7541, year: 2017, isOwned: true },
  { name: 'Titanic', theme: 'Icons', setNumber: '10294-1', pieceCount: 9090, year: 2021 },
  { name: 'Bonsai Tree', theme: 'Botanicals', setNumber: '10281', pieceCount: 878, year: 2021 },
  // Loose bricks, with no set number or year: the set number and year sorts put it last both ways.
  { name: 'Loose Bricks' },
];

const legoThemeIds = await namedRowsIn(() =>
  prisma.category.createManyAndReturn({
    data: LEGO_THEME_NAMES.map((name) => ({ section: LEGO_SECTION, name })),
    select: NAME_SELECT,
  }),
);
const legoOwned = await prisma.collection.findFirst({
  where: { section: LEGO_SECTION, isDefault: true },
  select: NAME_SELECT,
});

if (!legoOwned) throw new Error('The Lego "Owned" collection is missing: run yarn db:migrate first');

for (const legoSet of LEGO_SETS) {
  const created = await prisma.entry.create({
    data: {
      section: LEGO_SECTION,
      name: legoSet.name,
      categoryId: legoSet.theme ? idFor(legoThemeIds, 'lego theme', legoSet.theme) : null,
      legoDetails: {
        create: {
          setNumber: legoSet.setNumber ?? null,
          pieceCount: legoSet.pieceCount ?? null,
          year: legoSet.year ?? null,
        },
      },
    },
    select: NAME_SELECT,
  });

  if (legoSet.isOwned)
    await prisma.collectionItem.create({ data: { collectionId: legoOwned.id, entryId: created.id } });
}

// The Books section: its own category, authors and series, a few books, and one of them in its Owned. Mirrors
// web/src/mocks/mockBooksSeed.ts.
const BOOK_CATEGORY_NAMES = ['Fantasy', 'Manga'];
const AUTHOR_NAMES = ['Terry Pratchett', 'Eiichiro Oda', 'Frank Herbert'];
const BOOK_SERIES_NAMES = ['Discworld', 'One Piece'];

type SeedBook = {
  name: string;
  category?: string;
  author?: string;
  series?: string;
  isbn?: string;
  format?: BookFormat;
  volumeNumber?: number;
  isOwned?: boolean;
};

const BOOKS: SeedBook[] = [
  {
    name: 'The Colour of Magic',
    category: 'Fantasy',
    author: 'Terry Pratchett',
    series: 'Discworld',
    isbn: '9780552124751',
    format: 'PAPERBACK',
    volumeNumber: 1,
    isOwned: true,
  },
  {
    name: 'Romance Dawn',
    category: 'Manga',
    author: 'Eiichiro Oda',
    series: 'One Piece',
    isbn: '9781569319017',
    format: 'MANGA',
    volumeNumber: 1,
  },
  { name: 'Dune', author: 'Frank Herbert', format: 'HARDCOVER' },
];

const bookCategoryIds = await namedRowsIn(() =>
  prisma.category.createManyAndReturn({
    data: BOOK_CATEGORY_NAMES.map((name) => ({ section: BOOKS_SECTION, name })),
    select: NAME_SELECT,
  }),
);
const authorIds = await namedRowsIn(() =>
  prisma.author.createManyAndReturn({
    data: AUTHOR_NAMES.map((name) => ({ section: BOOKS_SECTION, name })),
    select: NAME_SELECT,
  }),
);
const bookSeriesIds = await namedRowsIn(() =>
  prisma.series.createManyAndReturn({
    data: BOOK_SERIES_NAMES.map((name) => ({ section: BOOKS_SECTION, name })),
    select: NAME_SELECT,
  }),
);
const booksOwned = await prisma.collection.findFirst({
  where: { section: BOOKS_SECTION, isDefault: true },
  select: NAME_SELECT,
});

if (!booksOwned) throw new Error('The Books "Owned" collection is missing: run yarn db:migrate first');

for (const book of BOOKS) {
  const created = await prisma.entry.create({
    data: {
      section: BOOKS_SECTION,
      name: book.name,
      categoryId: book.category ? idFor(bookCategoryIds, 'book category', book.category) : null,
      bookDetails: {
        create: {
          authorId: book.author ? idFor(authorIds, 'author', book.author) : null,
          seriesId: book.series ? idFor(bookSeriesIds, 'book series', book.series) : null,
          isbn: book.isbn ?? null,
          format: book.format ?? null,
          volumeNumber: book.volumeNumber ?? null,
        },
      },
    },
    select: NAME_SELECT,
  });

  if (book.isOwned) await prisma.collectionItem.create({ data: { collectionId: booksOwned.id, entryId: created.id } });
}

// Solid-colour placeholders through the real pipeline, so dev lists have thumbnails of the right shape.
function seedImage(hue: number): Promise<Buffer> {
  return generateImage({
    width: SEED_IMAGE_PX,
    height: SEED_IMAGE_PX,
    background: `hsl(${hue}, ${SEED_SATURATION}%, ${SEED_LIGHTNESS}%)`,
  });
}

let imageCount = 0;

for (const [index, row] of funkoRows.entries()) {
  for (let position = 0; position < IMAGES_PER_FUNKO; position += 1) {
    const hue = (index * HUE_STEP + position * (HUE_MAX / IMAGES_PER_FUNKO)) % HUE_MAX;
    const stored = await processImage(row.id, await seedImage(hue));

    await prisma.entryImage.create({ data: { entryId: row.id, position, ...stored } });
    imageCount += 1;
  }
}

logger.info(
  {
    categories: categoryRows.length,
    series: seriesRows.length,
    funkos: funkoRows.length,
    collections: collectionRows.length,
    tags: tagRows.length,
    items: ITEMS.length,
    images: imageCount,
    statues: STATUES.length,
    mediaTitles: MEDIA_TITLES.length,
    legoSets: LEGO_SETS.length,
    books: BOOKS.length,
  },
  'seeded',
);

await prisma.$disconnect();
