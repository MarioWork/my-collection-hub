// The Statues section's seed rows. Mirrors the statues in api/prisma/seed.ts, in the same order.
import { SectionUtil } from '@app-types/utility';
import { DEFAULT_CURRENCY } from '@utils/moneyUtils';
import type { MockCategoryRow, MockItemRow, MockManagedValueRow, MockStatueRow } from './mockStore.type';
import { mockDate } from './mockStoreUtils';

const CATEGORY_NAMES = ['Marvel', 'DC'];
const MAKER_NAMES = ['Sideshow', 'Prime 1 Studio', 'Iron Studios'];
const SCALE_NAMES = ['1:4', '1:6', '1:10'];

type SeedStatue = { name: string; category: string; maker: string; scale: string; isOwned?: boolean };

const SEED_STATUES: SeedStatue[] = [
  { name: 'Iron Man Mark III', category: 'Marvel', maker: 'Sideshow', scale: '1:4', isOwned: true },
  { name: 'Batman Hush', category: 'DC', maker: 'Prime 1 Studio', scale: '1:4' },
  { name: 'Groot', category: 'Marvel', maker: 'Iron Studios', scale: '1:10' },
];

// Where the statues' rows start, after the other tables' own rows.
export type StatuesSeedStart = {
  entryId: number;
  categoryId: number;
  itemId: number;
  ownedCollectionId: number;
  // The statues were added after every funko, as in the API's seed: their dates come after the funkos'.
  dateIndex: number;
};

type StatuesSeed = {
  categories: MockCategoryRow[];
  makers: MockManagedValueRow[];
  scales: MockManagedValueRow[];
  statues: MockStatueRow[];
  items: MockItemRow[];
};

function valueRows(names: string[], firstId: number): MockManagedValueRow[] {
  return names.map((name, index) => ({
    id: firstId + index,
    section: SectionUtil.STATUES,
    name,
    createdAt: mockDate(index),
    updatedAt: mockDate(index),
  }));
}

function idOf(rows: { id: number; name: string }[], name: string): number | null {
  return rows.find((row) => row.name === name)?.id ?? null;
}

export function createStatuesSeed(start: StatuesSeedStart): StatuesSeed {
  const categories: MockCategoryRow[] = valueRows(CATEGORY_NAMES, start.categoryId);
  const makers = valueRows(MAKER_NAMES, 1);
  const scales = valueRows(SCALE_NAMES, 1);
  const statues: MockStatueRow[] = SEED_STATUES.map((seed, index) => ({
    id: start.entryId + index,
    section: SectionUtil.STATUES,
    name: seed.name,
    categoryId: idOf(categories, seed.category),
    makerId: idOf(makers, seed.maker),
    scaleId: idOf(scales, seed.scale),
    createdAt: mockDate(start.dateIndex + index),
    updatedAt: mockDate(start.dateIndex + index),
  }));
  const owned = statues.filter((_, index) => SEED_STATUES[index]?.isOwned === true);
  const items: MockItemRow[] = owned.map((statue, index) => ({
    id: start.itemId + index,
    collectionId: start.ownedCollectionId,
    entryId: statue.id,
    quantity: 1,
    condition: null,
    purchasePriceCents: null,
    purchaseCurrency: DEFAULT_CURRENCY,
    purchasedAt: null,
    notes: null,
    tagIds: [],
    createdAt: statue.createdAt,
    updatedAt: statue.updatedAt,
  }));

  return { categories, makers, scales, statues, items };
}
