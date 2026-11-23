// The Lego section's seed rows. Mirrors the sets in api/prisma/seed.ts, in the same order.
import { SectionUtil } from '@app-types/utility';
import { DEFAULT_CURRENCY } from '@utils/moneyUtils';
import type { MockCategoryRow, MockItemRow, MockLegoSetRow } from './mockStore.type';
import { idOfName, mockDate } from './mockStoreUtils';

const THEME_NAMES = ['Star Wars', 'Icons', 'Botanicals'];

type SeedLegoSet = {
  name: string;
  theme: string | null;
  setNumber: string | null;
  pieceCount: number | null;
  year: number | null;
  isOwned?: boolean;
};

const SEED_LEGO_SETS: SeedLegoSet[] = [
  { name: 'Millennium Falcon', theme: 'Star Wars', setNumber: '75192', pieceCount: 7541, year: 2017, isOwned: true },
  { name: 'Titanic', theme: 'Icons', setNumber: '10294-1', pieceCount: 9090, year: 2021 },
  { name: 'Bonsai Tree', theme: 'Botanicals', setNumber: '10281', pieceCount: 878, year: 2021 },
  // Loose bricks, with no set number or year: the set number and year sorts put it last both ways.
  { name: 'Loose Bricks', theme: null, setNumber: null, pieceCount: null, year: null },
];

// Where the sets' rows start, after the other tables' own rows.
type LegoSeedStart = {
  entryId: number;
  categoryId: number;
  itemId: number;
  ownedCollectionId: number;
  // The sets were added after every other seeded entry, as in the API's seed: their dates come after those.
  dateIndex: number;
};

type LegoSeed = {
  categories: MockCategoryRow[];
  legoSets: MockLegoSetRow[];
  items: MockItemRow[];
};

function themeRows(firstId: number): MockCategoryRow[] {
  return THEME_NAMES.map((name, index) => ({
    id: firstId + index,
    section: SectionUtil.LEGO,
    name,
    createdAt: mockDate(index),
    updatedAt: mockDate(index),
  }));
}

function ownedItem(legoSet: MockLegoSetRow, id: number, collectionId: number): MockItemRow {
  return {
    id,
    collectionId,
    entryId: legoSet.id,
    quantity: 1,
    condition: null,
    purchasePriceCents: null,
    purchaseCurrency: DEFAULT_CURRENCY,
    purchasedAt: null,
    notes: null,
    tagIds: [],
    createdAt: legoSet.createdAt,
    updatedAt: legoSet.updatedAt,
  };
}

export function createLegoSeed(start: LegoSeedStart): LegoSeed {
  const categories = themeRows(start.categoryId);
  const legoSets: MockLegoSetRow[] = SEED_LEGO_SETS.map((seed, index) => ({
    id: start.entryId + index,
    section: SectionUtil.LEGO,
    name: seed.name,
    categoryId: idOfName(categories, seed.theme),
    setNumber: seed.setNumber,
    pieceCount: seed.pieceCount,
    year: seed.year,
    createdAt: mockDate(start.dateIndex + index),
    updatedAt: mockDate(start.dateIndex + index),
  }));
  const owned = legoSets.filter((_, index) => SEED_LEGO_SETS[index]?.isOwned === true);
  const items = owned.map((legoSet, index) => ownedItem(legoSet, start.itemId + index, start.ownedCollectionId));

  return { categories, legoSets, items };
}
