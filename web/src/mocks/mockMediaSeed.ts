// The Media section's seed rows. Mirrors api/prisma/seedData/media.ts, in the same order. Prices are
// illustrative, not a price guide.
import { ItemConditionUtil, MediaFormatUtil, MediaTypeUtil, SectionUtil } from '@app-types/utility';
import type {
  MockCategoryRow,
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
  year?: number;
};

const CATEGORY_NAMES = ['Sci-fi', 'Adventure', 'Animation', 'Drama', 'Horror', 'Rock'];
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
  // Only a name: no category, type, format, year or image.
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
    condition: ItemConditionUtil.LIKE_NEW,
    priceCents: 2999,
    purchasedAt: '2023-08-19',
    tags: ['Living room'],
    notes: 'Final Cut steelbook',
  },
  {
    entry: 'The Matrix',
    collection: 'Owned',
    condition: ItemConditionUtil.GOOD,
    priceCents: 999,
    purchasedAt: '2021-06-04',
    tags: ['Living room'],
  },
  {
    entry: 'Jurassic Park',
    collection: 'Owned',
    condition: ItemConditionUtil.SCRATCHED,
    priceCents: 499,
    purchasedAt: '2020-01-12',
    tags: ['Bedroom shelf'],
    notes: 'Cracked case',
  },
  {
    entry: 'My Neighbor Totoro',
    collection: 'Owned',
    condition: ItemConditionUtil.GOOD,
    priceCents: 1799,
    purchasedAt: '2024-12-21',
    tags: ['Bedroom shelf'],
  },
  {
    entry: 'Breaking Bad: The Complete Series',
    collection: 'Owned',
    condition: ItemConditionUtil.GOOD,
    priceCents: 5999,
    purchasedAt: '2022-11-25',
    tags: ['Living room', 'Lent out'],
  },
  {
    entry: 'Cowboy Bebop',
    collection: 'Owned',
    condition: ItemConditionUtil.SEALED,
    priceCents: 4499,
    purchasedAt: '2025-04-02',
    tags: ['Bedroom shelf'],
  },
  {
    entry: 'The Dark Side of the Moon',
    collection: 'Owned',
    condition: ItemConditionUtil.GOOD,
    priceCents: 2899,
    purchasedAt: '2023-03-01',
    tags: ['Living room'],
  },
  {
    entry: 'Rumours',
    collection: 'Owned',
    condition: ItemConditionUtil.SEALED,
    priceCents: 2699,
    purchasedAt: '2024-08-08',
    tags: ['Living room'],
    notes: 'Still sealed',
  },
  {
    entry: 'Nevermind',
    collection: 'Owned',
    quantity: 2,
    condition: ItemConditionUtil.GOOD,
    priceCents: 899,
    purchasedAt: '2016-09-24',
    tags: ['Bedroom shelf'],
  },
  { entry: 'Random Access Memories', collection: 'Owned', priceCents: 3299 },
  { entry: 'Dune: Part Two', collection: 'Wishlist' },
  { entry: 'Kind of Blue', collection: 'Wishlist' },
  { entry: 'The Shining', collection: 'Wishlist' },
  { entry: 'Interstellar', collection: 'Wishlist' },
  // Every entry has a copy (an entry exists only while it is in a collection): one plain item each for the rest.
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
  { entry: 'OK Computer', collection: 'Owned' },
];

type MediaSeed = SectionSeedRows & { mediaTitles: MockMediaTitleRow[] };

export function createMediaSeed(start: SectionSeedStart): MediaSeed {
  const categories: MockCategoryRow[] = sectionValueRows(SectionUtil.MEDIA, CATEGORY_NAMES, start.categoryId);
  const tags = sectionTagRows(SectionUtil.MEDIA, TAG_NAMES, start.tagId);
  const seededTitles: MockMediaTitleRow[] = SEED_TITLES.map((seed, index) => ({
    id: start.entryId + index,
    section: SectionUtil.MEDIA,
    name: seed.name,
    categoryId: idOfName(categories, seed.category),
    type: seed.type ?? null,
    format: seed.format ?? null,
    year: seed.year ?? null,
    createdAt: seedEntryDate(SectionUtil.MEDIA, index, SEED_TITLES.length),
    updatedAt: seedEntryDate(SectionUtil.MEDIA, index, SEED_TITLES.length),
  }));
  const { entries, items, images } = sectionEntryRows(seededTitles, SEED_TITLES, SEED_ITEMS, tags, start);

  return { categories, tags, mediaTitles: entries, entries, items, images };
}
