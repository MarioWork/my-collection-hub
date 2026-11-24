// The Media section's seed rows. Mirrors api/prisma/seedData/media.ts, in the same order. Prices are
// illustrative, not a price guide.
import { ItemConditionUtil, MediaFormatUtil, MediaTypeUtil, SectionUtil } from '@app-types/utility';
import type {
  MockCategoryRow,
  MockManagedValueRow,
  MockMediaTitleRow,
  MockSeedImageCount,
  MockSeedItem,
  SectionSeedRows,
  SectionSeedStart,
} from './mockStore.type';
import { sectionEntryRows, sectionTagRows } from './mockSectionSeedUtils';
import { idOfName, sectionValueRows, seedEntryDate } from './mockStoreUtils';

type SeedMediaTitle = MockSeedImageCount & {
  name: string;
  category?: string;
  type?: MediaTypeUtil;
  format?: MediaFormatUtil;
  platform?: string;
  year?: number;
};

const CATEGORY_NAMES = ['Sci-fi', 'Adventure', 'Animation', 'Drama', 'Horror', 'RPG', 'Rock'];
const PLATFORM_NAMES = ['PlayStation 5', 'Switch', 'PlayStation 4', 'Xbox Series X', 'Nintendo 64', 'Game Boy', 'PC'];
const TAG_NAMES = ['Living room', 'Bedroom shelf', 'Lent out'];

const SEED_TITLES: SeedMediaTitle[] = [
  {
    name: 'Alien',
    category: 'Sci-fi',
    type: MediaTypeUtil.MOVIE,
    format: MediaFormatUtil.UHD_4K,
    year: 1979,
    imageCount: 2,
  },
  {
    name: 'The Legend of Zelda: Tears of the Kingdom',
    category: 'Adventure',
    type: MediaTypeUtil.GAME,
    format: MediaFormatUtil.CARTRIDGE,
    platform: 'Switch',
    year: 2023,
    imageCount: 2,
  },
  { name: 'Abbey Road', type: MediaTypeUtil.MUSIC, format: MediaFormatUtil.VINYL, year: 1969 },
  // No year: the year sort puts it last both ways.
  { name: 'Spirited Away', type: MediaTypeUtil.MOVIE, format: MediaFormatUtil.BLU_RAY },
  {
    name: 'Blade Runner',
    category: 'Sci-fi',
    type: MediaTypeUtil.MOVIE,
    format: MediaFormatUtil.UHD_4K,
    year: 1982,
    imageCount: 3,
  },
  { name: 'The Matrix', category: 'Sci-fi', type: MediaTypeUtil.MOVIE, format: MediaFormatUtil.BLU_RAY, year: 1999 },
  { name: 'Interstellar', category: 'Sci-fi', type: MediaTypeUtil.MOVIE, format: MediaFormatUtil.UHD_4K, year: 2014 },
  { name: 'Dune: Part Two', category: 'Sci-fi', type: MediaTypeUtil.MOVIE, format: MediaFormatUtil.UHD_4K, year: 2024 },
  { name: 'Jurassic Park', category: 'Adventure', type: MediaTypeUtil.MOVIE, format: MediaFormatUtil.DVD, year: 1993 },
  {
    name: 'Raiders of the Lost Ark',
    category: 'Adventure',
    type: MediaTypeUtil.MOVIE,
    format: MediaFormatUtil.BLU_RAY,
    year: 1981,
  },
  {
    name: 'Back to the Future',
    category: 'Sci-fi',
    type: MediaTypeUtil.MOVIE,
    format: MediaFormatUtil.DVD,
    year: 1985,
    imageCount: 0,
  },
  // Only a name: no category, type, format, platform, year or image.
  { name: 'Bargain Bin DVD', imageCount: 0 },
  {
    name: 'My Neighbor Totoro',
    category: 'Animation',
    type: MediaTypeUtil.MOVIE,
    format: MediaFormatUtil.BLU_RAY,
    year: 1988,
    imageCount: 2,
  },
  { name: 'Toy Story', category: 'Animation', type: MediaTypeUtil.MOVIE, format: MediaFormatUtil.DVD, year: 1995 },
  {
    name: 'Spider-Man: Into the Spider-Verse',
    category: 'Animation',
    type: MediaTypeUtil.MOVIE,
    format: MediaFormatUtil.UHD_4K,
    year: 2018,
  },
  { name: 'The Shining', category: 'Horror', type: MediaTypeUtil.MOVIE, format: MediaFormatUtil.UHD_4K, year: 1980 },
  {
    name: 'Breaking Bad: The Complete Series',
    category: 'Drama',
    type: MediaTypeUtil.TV_SERIES,
    format: MediaFormatUtil.BLU_RAY,
    year: 2013,
  },
  {
    name: 'The Sopranos: The Complete Series',
    category: 'Drama',
    type: MediaTypeUtil.TV_SERIES,
    format: MediaFormatUtil.DVD,
    year: 2007,
  },
  {
    name: 'Stranger Things: Season 1',
    category: 'Sci-fi',
    type: MediaTypeUtil.TV_SERIES,
    format: MediaFormatUtil.BLU_RAY,
    year: 2016,
  },
  // Format not noted.
  {
    name: 'Avatar: The Last Airbender',
    category: 'Animation',
    type: MediaTypeUtil.TV_SERIES,
    year: 2005,
    imageCount: 0,
  },
  {
    name: 'Cowboy Bebop',
    category: 'Animation',
    type: MediaTypeUtil.TV_SERIES,
    format: MediaFormatUtil.BLU_RAY,
    year: 1998,
  },
  {
    name: 'Super Mario 64',
    category: 'Adventure',
    type: MediaTypeUtil.GAME,
    format: MediaFormatUtil.CARTRIDGE,
    platform: 'Nintendo 64',
    year: 1996,
  },
  {
    name: 'The Legend of Zelda: Ocarina of Time',
    category: 'Adventure',
    type: MediaTypeUtil.GAME,
    format: MediaFormatUtil.CARTRIDGE,
    platform: 'Nintendo 64',
    year: 1998,
  },
  {
    name: 'Pokémon Red',
    category: 'RPG',
    type: MediaTypeUtil.GAME,
    format: MediaFormatUtil.CARTRIDGE,
    platform: 'Game Boy',
    year: 1996,
  },
  {
    name: 'Elden Ring',
    category: 'RPG',
    type: MediaTypeUtil.GAME,
    format: MediaFormatUtil.GAME_DISC,
    platform: 'PlayStation 5',
    year: 2022,
    imageCount: 2,
  },
  {
    name: 'God of War Ragnarök',
    category: 'Adventure',
    type: MediaTypeUtil.GAME,
    format: MediaFormatUtil.GAME_DISC,
    platform: 'PlayStation 5',
    year: 2022,
  },
  {
    name: 'Final Fantasy VII Rebirth',
    category: 'RPG',
    type: MediaTypeUtil.GAME,
    format: MediaFormatUtil.GAME_DISC,
    platform: 'PlayStation 5',
    year: 2024,
  },
  {
    name: 'The Last of Us Part II',
    category: 'Adventure',
    type: MediaTypeUtil.GAME,
    format: MediaFormatUtil.GAME_DISC,
    platform: 'PlayStation 4',
    year: 2020,
  },
  {
    name: 'Halo Infinite',
    category: 'Sci-fi',
    type: MediaTypeUtil.GAME,
    format: MediaFormatUtil.GAME_DISC,
    platform: 'Xbox Series X',
    year: 2021,
  },
  // A boxed PC copy with a download code: no disc format.
  { name: "Baldur's Gate 3", category: 'RPG', type: MediaTypeUtil.GAME, platform: 'PC', year: 2023, imageCount: 0 },
  {
    name: 'Super Mario Odyssey',
    category: 'Adventure',
    type: MediaTypeUtil.GAME,
    format: MediaFormatUtil.CARTRIDGE,
    platform: 'Switch',
    year: 2017,
  },
  {
    name: 'Hollow Knight',
    category: 'Adventure',
    type: MediaTypeUtil.GAME,
    format: MediaFormatUtil.CARTRIDGE,
    platform: 'Switch',
    year: 2018,
  },
  {
    name: 'The Dark Side of the Moon',
    category: 'Rock',
    type: MediaTypeUtil.MUSIC,
    format: MediaFormatUtil.VINYL,
    year: 1973,
    imageCount: 2,
  },
  { name: 'Rumours', category: 'Rock', type: MediaTypeUtil.MUSIC, format: MediaFormatUtil.VINYL, year: 1977 },
  { name: 'Nevermind', category: 'Rock', type: MediaTypeUtil.MUSIC, format: MediaFormatUtil.CD, year: 1991 },
  { name: 'OK Computer', category: 'Rock', type: MediaTypeUtil.MUSIC, format: MediaFormatUtil.CD, year: 1997 },
  { name: 'Kind of Blue', type: MediaTypeUtil.MUSIC, format: MediaFormatUtil.VINYL, year: 1959 },
  { name: 'Random Access Memories', type: MediaTypeUtil.MUSIC, format: MediaFormatUtil.VINYL, year: 2013 },
];

const SEED_ITEMS: MockSeedItem[] = [
  // The first copy keeps every optional field empty.
  { entry: 'Alien', collection: 'Owned' },
  {
    entry: 'Blade Runner',
    collection: 'Owned',
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 2999,
    purchasedAt: '2023-08-19',
    tags: ['Living room'],
    notes: 'Final Cut steelbook',
  },
  {
    entry: 'The Matrix',
    collection: 'Owned',
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 999,
    purchasedAt: '2021-06-04',
    tags: ['Living room'],
  },
  {
    entry: 'Jurassic Park',
    collection: 'Owned',
    condition: ItemConditionUtil.BOX_DAMAGED,
    priceCents: 499,
    purchasedAt: '2020-01-12',
    tags: ['Bedroom shelf'],
    notes: 'Cracked case',
  },
  {
    entry: 'My Neighbor Totoro',
    collection: 'Owned',
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 1799,
    purchasedAt: '2024-12-21',
    tags: ['Bedroom shelf'],
  },
  {
    entry: 'Breaking Bad: The Complete Series',
    collection: 'Owned',
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 5999,
    purchasedAt: '2022-11-25',
    tags: ['Living room', 'Lent out'],
  },
  {
    entry: 'Cowboy Bebop',
    collection: 'Owned',
    condition: ItemConditionUtil.MINT_IN_BOX,
    priceCents: 4499,
    purchasedAt: '2025-04-02',
    tags: ['Bedroom shelf'],
  },
  {
    entry: 'Super Mario 64',
    collection: 'Owned',
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 3500,
    purchasedAt: '2019-07-30',
    tags: ['Bedroom shelf'],
    notes: 'Cartridge only',
  },
  {
    entry: 'Pokémon Red',
    collection: 'Owned',
    quantity: 2,
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 4000,
    purchasedAt: '2018-03-15',
    tags: ['Bedroom shelf'],
  },
  {
    entry: 'Elden Ring',
    collection: 'Owned',
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 5999,
    purchasedAt: '2022-02-25',
    tags: ['Living room'],
  },
  {
    entry: 'God of War Ragnarök',
    collection: 'Owned',
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 6999,
    purchasedAt: '2022-11-09',
    tags: ['Living room', 'Lent out'],
  },
  {
    entry: 'Super Mario Odyssey',
    collection: 'Owned',
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 4999,
    purchasedAt: '2017-10-27',
    tags: ['Living room'],
  },
  {
    entry: 'The Dark Side of the Moon',
    collection: 'Owned',
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 2899,
    purchasedAt: '2023-03-01',
    tags: ['Living room'],
  },
  {
    entry: 'Rumours',
    collection: 'Owned',
    condition: ItemConditionUtil.MINT_IN_BOX,
    priceCents: 2699,
    purchasedAt: '2024-08-08',
    tags: ['Living room'],
    notes: 'Still sealed',
  },
  {
    entry: 'Nevermind',
    collection: 'Owned',
    quantity: 2,
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 899,
    purchasedAt: '2016-09-24',
    tags: ['Bedroom shelf'],
  },
  { entry: 'Random Access Memories', collection: 'Owned', priceCents: 3299 },
  { entry: 'Dune: Part Two', collection: 'Wishlist' },
  { entry: 'Final Fantasy VII Rebirth', collection: 'Wishlist', notes: 'Wait for a sale' },
  { entry: 'Hollow Knight', collection: 'Wishlist' },
  { entry: 'Kind of Blue', collection: 'Wishlist' },
  { entry: 'The Shining', collection: 'Wishlist' },
  { entry: 'Interstellar', collection: 'Wishlist' },
  // Every entry has a copy (an entry exists only while it is in a collection): one plain item each for the rest.
  { entry: 'The Legend of Zelda: Tears of the Kingdom', collection: 'Owned' },
  { entry: 'Abbey Road', collection: 'Owned' },
  { entry: 'Spirited Away', collection: 'Owned' },
  { entry: 'Raiders of the Lost Ark', collection: 'Owned' },
  { entry: 'Back to the Future', collection: 'Owned' },
  { entry: 'Bargain Bin DVD', collection: 'Owned' },
  { entry: 'Toy Story', collection: 'Owned' },
  { entry: 'Spider-Man: Into the Spider-Verse', collection: 'Owned' },
  { entry: 'The Sopranos: The Complete Series', collection: 'Owned' },
  { entry: 'Stranger Things: Season 1', collection: 'Owned' },
  { entry: 'Avatar: The Last Airbender', collection: 'Owned' },
  { entry: 'The Legend of Zelda: Ocarina of Time', collection: 'Owned' },
  { entry: 'The Last of Us Part II', collection: 'Owned' },
  { entry: 'Halo Infinite', collection: 'Owned' },
  { entry: "Baldur's Gate 3", collection: 'Owned' },
  { entry: 'OK Computer', collection: 'Owned' },
];

type MediaSeed = SectionSeedRows & { platforms: MockManagedValueRow[]; mediaTitles: MockMediaTitleRow[] };

export function createMediaSeed(start: SectionSeedStart): MediaSeed {
  const categories: MockCategoryRow[] = sectionValueRows(SectionUtil.MEDIA, CATEGORY_NAMES, start.categoryId);
  const platforms = sectionValueRows(SectionUtil.MEDIA, PLATFORM_NAMES, 1);
  const tags = sectionTagRows(SectionUtil.MEDIA, TAG_NAMES, start.tagId);
  const seededTitles: MockMediaTitleRow[] = SEED_TITLES.map((seed, index) => ({
    id: start.entryId + index,
    section: SectionUtil.MEDIA,
    name: seed.name,
    categoryId: idOfName(categories, seed.category),
    type: seed.type ?? null,
    format: seed.format ?? null,
    platformId: idOfName(platforms, seed.platform),
    year: seed.year ?? null,
    createdAt: seedEntryDate(SectionUtil.MEDIA, index),
    updatedAt: seedEntryDate(SectionUtil.MEDIA, index),
  }));
  const { entries, items, images } = sectionEntryRows(seededTitles, SEED_TITLES, SEED_ITEMS, tags, start);

  return { categories, platforms, tags, mediaTitles: entries, entries, items, images };
}
