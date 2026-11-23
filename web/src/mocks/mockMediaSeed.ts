// The Media section's seed rows. Mirrors the titles in api/prisma/seed.ts, in the same order.
import { MediaFormatUtil, MediaTypeUtil, SectionUtil } from '@app-types/utility';
import { DEFAULT_CURRENCY } from '@utils/moneyUtils';
import type { MockCategoryRow, MockItemRow, MockManagedValueRow, MockMediaTitleRow } from './mockStore.type';
import { idOfName, mockDate } from './mockStoreUtils';

const CATEGORY_NAMES = ['Sci-fi', 'Adventure'];
const PLATFORM_NAMES = ['PlayStation 5', 'Switch'];

type SeedMediaTitle = {
  name: string;
  category: string | null;
  type: MediaTypeUtil;
  format: MediaFormatUtil;
  platform: string | null;
  year: number | null;
  isOwned?: boolean;
};

const SEED_TITLES: SeedMediaTitle[] = [
  {
    name: 'Alien',
    category: 'Sci-fi',
    type: MediaTypeUtil.MOVIE,
    format: MediaFormatUtil.UHD_4K,
    platform: null,
    year: 1979,
    isOwned: true,
  },
  {
    name: 'The Legend of Zelda: Tears of the Kingdom',
    category: 'Adventure',
    type: MediaTypeUtil.GAME,
    format: MediaFormatUtil.CARTRIDGE,
    platform: 'Switch',
    year: 2023,
  },
  {
    name: 'Abbey Road',
    category: null,
    type: MediaTypeUtil.MUSIC,
    format: MediaFormatUtil.VINYL,
    platform: null,
    year: 1969,
  },
  // No year: the year sort puts it last both ways.
  {
    name: 'Spirited Away',
    category: null,
    type: MediaTypeUtil.MOVIE,
    format: MediaFormatUtil.BLU_RAY,
    platform: null,
    year: null,
  },
];

// Where the titles' rows start, after the other tables' own rows.
export type MediaSeedStart = {
  entryId: number;
  categoryId: number;
  itemId: number;
  ownedCollectionId: number;
  // The titles were added after the statues, as in the API's seed: their dates come after.
  dateIndex: number;
};

type MediaSeed = {
  categories: MockCategoryRow[];
  platforms: MockManagedValueRow[];
  mediaTitles: MockMediaTitleRow[];
  items: MockItemRow[];
};

function valueRows(names: string[], firstId: number): MockManagedValueRow[] {
  return names.map((name, index) => ({
    id: firstId + index,
    section: SectionUtil.MEDIA,
    name,
    createdAt: mockDate(index),
    updatedAt: mockDate(index),
  }));
}

export function createMediaSeed(start: MediaSeedStart): MediaSeed {
  const categories: MockCategoryRow[] = valueRows(CATEGORY_NAMES, start.categoryId);
  const platforms = valueRows(PLATFORM_NAMES, 1);
  const mediaTitles: MockMediaTitleRow[] = SEED_TITLES.map((seed, index) => ({
    id: start.entryId + index,
    section: SectionUtil.MEDIA,
    name: seed.name,
    categoryId: idOfName(categories, seed.category),
    type: seed.type,
    format: seed.format,
    platformId: idOfName(platforms, seed.platform),
    year: seed.year,
    createdAt: mockDate(start.dateIndex + index),
    updatedAt: mockDate(start.dateIndex + index),
  }));
  const owned = mediaTitles.filter((_, index) => SEED_TITLES[index]?.isOwned === true);
  const items: MockItemRow[] = owned.map((title, index) => ({
    id: start.itemId + index,
    collectionId: start.ownedCollectionId,
    entryId: title.id,
    quantity: 1,
    condition: null,
    purchasePriceCents: null,
    purchaseCurrency: DEFAULT_CURRENCY,
    purchasedAt: null,
    notes: null,
    tagIds: [],
    createdAt: title.createdAt,
    updatedAt: title.updatedAt,
  }));

  return { categories, platforms, mediaTitles, items };
}
