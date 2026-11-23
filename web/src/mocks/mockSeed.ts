// The seed rows behind the mock store.
import {
  FunkoTypeUtil,
  ItemConditionUtil,
  SectionUtil,
  type FunkoTypeUtil as FunkoType,
  type ItemConditionUtil as ItemCondition,
} from '@app-types/utility';
import { DEFAULT_CURRENCY } from '@utils/moneyUtils';
import { createMockImageUrls, MOCK_IMAGE_SIZE_BYTES } from './mockImageUtils';
import type { MockCollectionRow, MockFunkoRow, MockImageRow, MockItemRow, MockStore } from './mockStore.type';
import { createStatuesSeed } from './mockStatuesSeed';
import { createMediaSeed } from './mockMediaSeed';
import { createLegoSeed } from './mockLegoSeed';
import { createBooksSeed } from './mockBooksSeed';
import { mockDate, mockEnv } from './mockStoreUtils';

type MockSeedData = Omit<MockStore, 'auth'>;

const OWNED_COLLECTION_ID = 1;
const WISHLIST_COLLECTION_ID = 2;
const OWNED_NAME = 'Owned';
const WISHLIST_NAME = 'Wishlist';
const OWNED_NOTES = 'Everything on the shelves and in the boxes';
const WISHLIST_NOTES = 'Next buys';
// The sections that start with only their Owned and Wishlist (inserted by the API's migrations), after Funko's.
const OTHER_SECTIONS = [SectionUtil.STATUES, SectionUtil.BOOKS, SectionUtil.MEDIA, SectionUtil.LEGO];
const COLLECTIONS_PER_SECTION = 2;

const CATEGORY_NAMES = ['Pop! Marvel', 'Pop! Television', 'Pop! Star Wars', 'Pop! Animation', 'Pop! Games'];
const TAG_NAMES = ['Box 1', 'Box 2', 'Display shelf'];
// Every funko has one. Mirrors api/prisma/seed.ts, in the same order (ids are positions).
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

type SeedFunko = {
  name: string;
  number: string;
  category: number;
  // 1-based index into SERIES_NAMES: every funko has one.
  series: number;
  type?: FunkoType;
  isChase?: boolean;
  exclusive?: string;
};

// Mirrors api/prisma/seed.ts so mock mode and a seeded API look alike.
const SEED_FUNKOS: SeedFunko[] = [
  { name: 'Spider-Man', number: '03', category: 1, series: 4 },
  { name: 'Iron Man', number: '04', category: 1, series: 5 },
  { name: 'Captain America', number: '06', category: 1, series: 6 },
  { name: 'Deadpool', number: '20', category: 1, series: 7 },
  { name: 'Thanos', number: '78', category: 1, series: 8 },
  { name: 'Thanos', number: '78', category: 1, series: 8, isChase: true },
  { name: 'Groot', number: '1203', category: 1, series: 9 },
  { name: 'Spider-Man (Integrated Suit)', number: '913', category: 1, series: 4, exclusive: 'Walmart' },
  { name: 'Eleven', number: '421', category: 2, series: 3 },
  { name: 'Eddie Munson', number: '1250', category: 2, series: 3 },
  { name: 'Dustin', number: '424', category: 2, series: 3 },
  { name: 'Vecna', number: '1312', category: 2, series: 3 },
  { name: 'Walter White', number: '162', category: 2, series: 10 },
  { name: 'Darth Vader', number: '01', category: 3, series: 11 },
  { name: 'Boba Fett', number: '08', category: 3, series: 11 },
  { name: 'Grogu', number: '368', category: 3, series: 2 },
  { name: 'The Mandalorian', number: '345', category: 3, series: 2 },
  { name: 'Ahsoka Tano', number: '464', category: 3, series: 12 },
  { name: 'Darth Maul', number: '09', category: 3, series: 11, exclusive: 'SDCC 2024' },
  { name: 'Goku', number: '09', category: 4, series: 13 },
  { name: 'Super Saiyan Goku', number: '14', category: 4, series: 13 },
  { name: 'Naruto', number: '71', category: 4, series: 14 },
  { name: 'Luffy', number: '98', category: 4, series: 15 },
  { name: 'Tanjiro', number: '867', category: 4, series: 16 },
  { name: 'Rick and Morty on Spaceship', number: '32', category: 4, series: 17, type: FunkoTypeUtil.POP_RIDES },
  { name: 'Link', number: '1026', category: 5, series: 18 },
  { name: 'Mario', number: '09', category: 5, series: 19 },
  { name: 'Pikachu', number: '353', category: 5, series: 20 },
  { name: 'Master Chief', number: '07', category: 5, series: 21 },
  { name: 'Kratos', number: '25', category: 5, series: 22, type: FunkoTypeUtil.POP_DELUXE },
];

type SeedItem = {
  funkoId: number;
  collectionId: number;
  quantity?: number;
  condition?: ItemCondition;
  priceCents?: number;
  purchasedAt?: string;
  tagIds?: number[];
  notes?: string;
};

const SEED_ITEMS: SeedItem[] = [
  {
    funkoId: 1,
    collectionId: OWNED_COLLECTION_ID,
    condition: ItemConditionUtil.MINT_IN_BOX,
    priceCents: 1499,
    purchasedAt: '2024-03-02',
    tagIds: [3],
  },
  {
    funkoId: 2,
    collectionId: OWNED_COLLECTION_ID,
    condition: ItemConditionUtil.MINT_IN_BOX,
    priceCents: 1299,
    purchasedAt: '2024-03-02',
    tagIds: [1],
  },
  {
    funkoId: 4,
    collectionId: OWNED_COLLECTION_ID,
    quantity: 2,
    condition: ItemConditionUtil.MINT_IN_BOX,
    priceCents: 1599,
    purchasedAt: '2024-05-18',
    tagIds: [1],
  },
  {
    funkoId: 5,
    collectionId: OWNED_COLLECTION_ID,
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 999,
    purchasedAt: '2023-11-11',
    tagIds: [3],
    notes: 'Box recycled',
  },
  {
    funkoId: 9,
    collectionId: OWNED_COLLECTION_ID,
    condition: ItemConditionUtil.MINT_IN_BOX,
    priceCents: 1499,
    purchasedAt: '2024-07-20',
    tagIds: [2],
  },
  {
    funkoId: 10,
    collectionId: OWNED_COLLECTION_ID,
    condition: ItemConditionUtil.MINT_IN_BOX,
    priceCents: 1799,
    purchasedAt: '2024-07-20',
    tagIds: [2],
  },
  {
    funkoId: 14,
    collectionId: OWNED_COLLECTION_ID,
    condition: ItemConditionUtil.BOX_DAMAGED,
    priceCents: 899,
    purchasedAt: '2022-12-24',
    tagIds: [1],
    notes: 'Corner dent',
  },
  {
    funkoId: 16,
    collectionId: OWNED_COLLECTION_ID,
    condition: ItemConditionUtil.MINT_IN_BOX,
    priceCents: 1499,
    purchasedAt: '2023-06-01',
    tagIds: [3],
  },
  {
    funkoId: 17,
    collectionId: OWNED_COLLECTION_ID,
    condition: ItemConditionUtil.MINT_IN_BOX,
    priceCents: 1499,
    purchasedAt: '2023-06-01',
    tagIds: [3],
  },
  {
    funkoId: 20,
    collectionId: OWNED_COLLECTION_ID,
    condition: ItemConditionUtil.MINT_IN_BOX,
    priceCents: 1399,
    purchasedAt: '2024-01-15',
    tagIds: [2],
  },
  {
    funkoId: 22,
    collectionId: OWNED_COLLECTION_ID,
    condition: ItemConditionUtil.MINT_IN_BOX,
    priceCents: 1399,
    purchasedAt: '2024-01-15',
    tagIds: [2],
  },
  {
    funkoId: 26,
    collectionId: OWNED_COLLECTION_ID,
    condition: ItemConditionUtil.MINT_IN_BOX,
    priceCents: 1599,
    purchasedAt: '2024-09-09',
    tagIds: [3],
  },
  {
    funkoId: 28,
    collectionId: OWNED_COLLECTION_ID,
    condition: ItemConditionUtil.MINT_IN_BOX,
    priceCents: 1299,
    purchasedAt: '2024-09-09',
    tagIds: [1],
  },
  {
    funkoId: 30,
    collectionId: OWNED_COLLECTION_ID,
    condition: ItemConditionUtil.MINT_IN_BOX,
    priceCents: 2499,
    purchasedAt: '2025-02-14',
    tagIds: [3],
  },
  {
    funkoId: 25,
    collectionId: OWNED_COLLECTION_ID,
    condition: ItemConditionUtil.MINT_IN_BOX,
    priceCents: 2999,
    purchasedAt: '2025-02-14',
    tagIds: [2],
  },
  { funkoId: 12, collectionId: WISHLIST_COLLECTION_ID },
  { funkoId: 18, collectionId: WISHLIST_COLLECTION_ID },
  { funkoId: 23, collectionId: WISHLIST_COLLECTION_ID },
  { funkoId: 29, collectionId: WISHLIST_COLLECTION_ID },
  { funkoId: 7, collectionId: WISHLIST_COLLECTION_ID, notes: 'Wait for a sale' },
];

const IMAGES_PER_FUNKO = 2;
// Generated funkos (`yarn dev:big`) get one to six images of varied sizes, like a real shelf.
const EXTRA_MAX_IMAGES = 6;
const EXTRA_BASE_IMAGE_BYTES = 120_000;
const EXTRA_IMAGE_BYTES_STEP = 37_000;
const EXTRA_IMAGE_BYTES_SPREAD = 9;
const EXTRA_OWNED_EVERY = 2;
const EXTRA_WISHLIST_EVERY = 7;
const EXTRA_CHASE_EVERY = 11;
const EXTRA_NUMBER_START = 2000;

// How many generated funkos to add: none in tests and normal mock mode.
const extraFunkoCount = Number(mockEnv.VITE_MOCK_EXTRA_FUNKOS ?? 0) || 0;

// "Iron Man 37": a seed name with a running number, in the seed's category and series, a chase now and
// then. Only for trying long lists; never in tests.
function createExtraFunkos(startId: number, startIndex: number): MockFunkoRow[] {
  return Array.from({ length: extraFunkoCount }, (_, offset) => {
    const seed = SEED_FUNKOS[offset % SEED_FUNKOS.length] ?? SEED_FUNKOS[0];
    const index = startIndex + offset;

    return {
      id: startId + offset,
      section: SectionUtil.FUNKO,
      name: `${seed?.name ?? 'Funko'} ${offset + 1}`,
      number: String(EXTRA_NUMBER_START + offset),
      type: seed?.type ?? FunkoTypeUtil.POP,
      categoryId: seed?.category ?? 1,
      seriesId: seed?.series ?? 1,
      isChase: offset % EXTRA_CHASE_EVERY === 0,
      exclusive: '',
      createdAt: mockDate(index),
      updatedAt: mockDate(index),
    };
  });
}

function createExtraImages(funkos: MockFunkoRow[], startId: number): MockImageRow[] {
  let nextId = startId;

  return funkos.flatMap((funko, funkoIndex) =>
    Array.from({ length: (funkoIndex % EXTRA_MAX_IMAGES) + 1 }, (_, position) => {
      const id = nextId;
      const sizeSpread = (funkoIndex + position) % EXTRA_IMAGE_BYTES_SPREAD;

      nextId += 1;

      return {
        id,
        entryId: funko.id,
        position,
        sizeBytes: EXTRA_BASE_IMAGE_BYTES + sizeSpread * EXTRA_IMAGE_BYTES_STEP,
        createdAt: funko.createdAt,
        ...createMockImageUrls(funko.name, id),
      };
    }),
  );
}

// Every other generated funko is owned, every seventh wishlisted.
function createExtraItems(funkos: MockFunkoRow[], startId: number): MockItemRow[] {
  const memberships = funkos.flatMap((funko, funkoIndex) => [
    ...(funkoIndex % EXTRA_OWNED_EVERY === 0 ? [{ funko, collectionId: OWNED_COLLECTION_ID }] : []),
    ...(funkoIndex % EXTRA_WISHLIST_EVERY === 0 ? [{ funko, collectionId: WISHLIST_COLLECTION_ID }] : []),
  ]);

  return memberships.map(({ funko, collectionId }, offset) => ({
    id: startId + offset,
    collectionId,
    entryId: funko.id,
    quantity: 1,
    condition: null,
    purchasePriceCents: null,
    purchaseCurrency: DEFAULT_CURRENCY,
    purchasedAt: null,
    notes: null,
    tagIds: [],
    createdAt: funko.createdAt,
    updatedAt: funko.updatedAt,
  }));
}

function createImages(funkos: MockFunkoRow[]): MockImageRow[] {
  let nextId = 1;

  return funkos.flatMap((funko, index) =>
    Array.from({ length: IMAGES_PER_FUNKO }, (_, position) => {
      const id = nextId;

      nextId += 1;

      return {
        id,
        entryId: funko.id,
        position,
        sizeBytes: MOCK_IMAGE_SIZE_BYTES,
        createdAt: mockDate(index),
        ...createMockImageUrls(funko.name, index * IMAGES_PER_FUNKO + position),
      };
    }),
  );
}

// The id of a section's Owned, after Funko's two collections and the sections before it.
function otherSectionOwnedId(sectionIndex: number): number {
  return WISHLIST_COLLECTION_ID + 1 + sectionIndex * COLLECTIONS_PER_SECTION;
}

// Owned (the default) and Wishlist for every section but Funko, with ids after Funko's two.
function createOtherSectionCollections(): MockCollectionRow[] {
  return OTHER_SECTIONS.flatMap((section, sectionIndex) => {
    const ownedId = otherSectionOwnedId(sectionIndex);

    return [
      {
        id: ownedId,
        section,
        name: OWNED_NAME,
        notes: OWNED_NOTES,
        isDefault: true,
        createdAt: mockDate(0),
        updatedAt: mockDate(0),
      },
      {
        id: ownedId + 1,
        section,
        name: WISHLIST_NAME,
        notes: WISHLIST_NOTES,
        isDefault: false,
        createdAt: mockDate(1),
        updatedAt: mockDate(1),
      },
    ];
  });
}

// Every table but auth, fresh: the seed rows, plus the generated ones for `yarn dev:big`.
export function createSeedData(): MockSeedData {
  const categories = CATEGORY_NAMES.map((name, index) => ({
    id: index + 1,
    section: SectionUtil.FUNKO,
    name,
    createdAt: mockDate(index),
    updatedAt: mockDate(index),
  }));
  const series = SERIES_NAMES.map((name, index) => ({
    id: index + 1,
    section: SectionUtil.FUNKO,
    name,
    createdAt: mockDate(index),
    updatedAt: mockDate(index),
  }));
  const tags = TAG_NAMES.map((name, index) => ({
    id: index + 1,
    section: SectionUtil.FUNKO,
    name,
    notes: null,
    createdAt: mockDate(index),
    updatedAt: mockDate(index),
  }));
  const collections: MockCollectionRow[] = [
    {
      id: OWNED_COLLECTION_ID,
      section: SectionUtil.FUNKO,
      name: OWNED_NAME,
      notes: OWNED_NOTES,
      isDefault: true,
      createdAt: mockDate(0),
      updatedAt: mockDate(0),
    },
    {
      id: WISHLIST_COLLECTION_ID,
      section: SectionUtil.FUNKO,
      name: WISHLIST_NAME,
      notes: WISHLIST_NOTES,
      isDefault: false,
      createdAt: mockDate(1),
      updatedAt: mockDate(1),
    },
    ...createOtherSectionCollections(),
  ];
  const funkos: MockFunkoRow[] = SEED_FUNKOS.map((seed, index) => ({
    id: index + 1,
    section: SectionUtil.FUNKO,
    name: seed.name,
    number: seed.number,
    type: seed.type ?? FunkoTypeUtil.POP,
    categoryId: seed.category,
    seriesId: seed.series,
    isChase: seed.isChase ?? false,
    exclusive: seed.exclusive ?? '',
    createdAt: mockDate(index),
    updatedAt: mockDate(index),
  }));
  const items: MockItemRow[] = SEED_ITEMS.map((seed, index) => ({
    id: index + 1,
    collectionId: seed.collectionId,
    entryId: seed.funkoId,
    quantity: seed.quantity ?? 1,
    condition: seed.condition ?? null,
    purchasePriceCents: seed.priceCents ?? null,
    purchaseCurrency: DEFAULT_CURRENCY,
    purchasedAt: seed.purchasedAt ?? null,
    notes: seed.notes ?? null,
    tagIds: seed.tagIds ?? [],
    createdAt: mockDate(index),
    updatedAt: mockDate(index),
  }));

  const seedImages = createImages(funkos);
  const extraFunkos = createExtraFunkos(funkos.length + 1, funkos.length);
  const extraImages = createExtraImages(extraFunkos, seedImages.length + 1);
  const extraItems = createExtraItems(extraFunkos, items.length + 1);
  const statuesSeed = createStatuesSeed({
    entryId: funkos.length + extraFunkos.length + 1,
    categoryId: categories.length + 1,
    itemId: items.length + extraItems.length + 1,
    ownedCollectionId: otherSectionOwnedId(OTHER_SECTIONS.indexOf(SectionUtil.STATUES)),
    dateIndex: funkos.length,
  });
  const mediaSeed = createMediaSeed({
    entryId: statuesSeed.statues.length + funkos.length + extraFunkos.length + 1,
    categoryId: categories.length + statuesSeed.categories.length + 1,
    itemId: items.length + extraItems.length + statuesSeed.items.length + 1,
    ownedCollectionId: otherSectionOwnedId(OTHER_SECTIONS.indexOf(SectionUtil.MEDIA)),
    dateIndex: funkos.length + statuesSeed.statues.length,
  });
  const legoSeed = createLegoSeed({
    entryId: statuesSeed.statues.length + mediaSeed.mediaTitles.length + funkos.length + extraFunkos.length + 1,
    categoryId: categories.length + statuesSeed.categories.length + mediaSeed.categories.length + 1,
    itemId: items.length + extraItems.length + statuesSeed.items.length + mediaSeed.items.length + 1,
    ownedCollectionId: otherSectionOwnedId(OTHER_SECTIONS.indexOf(SectionUtil.LEGO)),
    dateIndex: funkos.length + statuesSeed.statues.length + mediaSeed.mediaTitles.length,
  });
  const booksSeed = createBooksSeed({
    entryId:
      funkos.length +
      extraFunkos.length +
      statuesSeed.statues.length +
      mediaSeed.mediaTitles.length +
      legoSeed.legoSets.length +
      1,
    categoryId:
      categories.length + statuesSeed.categories.length + mediaSeed.categories.length + legoSeed.categories.length + 1,
    seriesId: series.length + 1,
    itemId:
      items.length + extraItems.length + statuesSeed.items.length + mediaSeed.items.length + legoSeed.items.length + 1,
    ownedCollectionId: otherSectionOwnedId(OTHER_SECTIONS.indexOf(SectionUtil.BOOKS)),
    dateIndex: funkos.length + statuesSeed.statues.length + mediaSeed.mediaTitles.length + legoSeed.legoSets.length,
  });

  return {
    categories: [
      ...categories,
      ...statuesSeed.categories,
      ...mediaSeed.categories,
      ...legoSeed.categories,
      ...booksSeed.categories,
    ],
    series: [...series, ...booksSeed.series],
    tags,
    collections,
    funkos: [...funkos, ...extraFunkos],
    statues: statuesSeed.statues,
    makers: statuesSeed.makers,
    scales: statuesSeed.scales,
    mediaTitles: mediaSeed.mediaTitles,
    platforms: mediaSeed.platforms,
    legoSets: legoSeed.legoSets,
    books: booksSeed.books,
    authors: booksSeed.authors,
    images: [...seedImages, ...extraImages],
    items: [...items, ...extraItems, ...statuesSeed.items, ...mediaSeed.items, ...legoSeed.items, ...booksSeed.items],
  };
}
