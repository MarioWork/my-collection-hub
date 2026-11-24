// The Statues section's seed rows. Mirrors api/prisma/seedData/statues.ts, in the same order. Prices are
// illustrative, not a price guide.
import { ItemConditionUtil, SectionUtil } from '@app-types/utility';
import type {
  MockCategoryRow,
  MockManagedValueRow,
  MockSeedImageCount,
  MockSeedItem,
  MockStatueRow,
  SectionSeedRows,
  SectionSeedStart,
} from './mockStore.type';
import { sectionEntryRows, sectionTagRows } from './mockSectionSeedUtils';
import { idOfName, sectionValueRows, seedEntryDate } from './mockStoreUtils';

type SeedStatue = MockSeedImageCount & { name: string; category?: string; maker?: string; scale?: string };

const CATEGORY_NAMES = ['Marvel', 'DC', 'Star Wars', 'Anime', 'Games', 'Horror'];
const MAKER_NAMES = [
  'Sideshow',
  'Prime 1 Studio',
  'Iron Studios',
  'XM Studios',
  'Tsume',
  'Kotobukiya',
  'Gentle Giant',
  'First 4 Figures',
  'Weta Workshop',
];
const SCALE_NAMES = ['1:4', '1:6', '1:10', '1:3', '1:7', '1:8'];
const TAG_NAMES = ['Display cabinet', 'Office', 'In storage'];

const SEED_STATUES: SeedStatue[] = [
  { name: 'Iron Man Mark III', category: 'Marvel', maker: 'Sideshow', scale: '1:4', imageCount: 2 },
  { name: 'Batman Hush', category: 'DC', maker: 'Prime 1 Studio', scale: '1:4', imageCount: 3 },
  { name: 'Groot', category: 'Marvel', maker: 'Iron Studios', scale: '1:10' },
  { name: 'Spider-Man Premium Format', category: 'Marvel', maker: 'Sideshow', scale: '1:4', imageCount: 2 },
  { name: 'Thanos Deluxe', category: 'Marvel', maker: 'Iron Studios', scale: '1:10' },
  { name: 'Black Panther Legacy Replica', category: 'Marvel', maker: 'Iron Studios', scale: '1:4' },
  { name: 'Wolverine Premium Format', category: 'Marvel', maker: 'Sideshow', scale: '1:4' },
  { name: 'Doctor Strange', category: 'Marvel', maker: 'Iron Studios', scale: '1:10', imageCount: 0 },
  { name: 'Superman Man of Steel', category: 'DC', maker: 'Prime 1 Studio', scale: '1:3', imageCount: 2 },
  { name: 'Wonder Woman', category: 'DC', maker: 'XM Studios', scale: '1:6' },
  { name: 'The Joker Premium Format', category: 'DC', maker: 'Sideshow', scale: '1:4' },
  { name: 'Harley Quinn ARTFX', category: 'DC', maker: 'Kotobukiya', scale: '1:7' },
  { name: 'Batman Arkham Knight', category: 'DC', maker: 'Prime 1 Studio', scale: '1:3' },
  { name: 'Darth Vader Premium Format', category: 'Star Wars', maker: 'Sideshow', scale: '1:4' },
  { name: 'Boba Fett Mythos', category: 'Star Wars', maker: 'Sideshow', scale: '1:4' },
  { name: 'The Mandalorian and Grogu', category: 'Star Wars', maker: 'Sideshow', scale: '1:6', imageCount: 2 },
  { name: 'Ahsoka Tano ARTFX', category: 'Star Wars', maker: 'Kotobukiya', scale: '1:7' },
  { name: 'Stormtrooper', category: 'Star Wars', maker: 'Gentle Giant', scale: '1:6', imageCount: 0 },
  // Only a name: no category, maker, scale or image.
  { name: 'Unpainted Dragon Kit', imageCount: 0 },
  { name: 'Goku Ultra Instinct', category: 'Anime', maker: 'Tsume', scale: '1:6', imageCount: 2 },
  { name: 'Vegeta Super Saiyan', category: 'Anime', maker: 'Tsume', scale: '1:6' },
  // An HQS line: no scale.
  { name: 'Naruto Uzumaki HQS', category: 'Anime', maker: 'Tsume' },
  { name: 'Monkey D. Luffy Gear 5', category: 'Anime', maker: 'XM Studios', scale: '1:6' },
  { name: 'Tanjiro Kamado', category: 'Anime', maker: 'Kotobukiya', scale: '1:8' },
  { name: 'Saitama', category: 'Anime', maker: 'Tsume' },
  { name: 'Link Breath of the Wild', category: 'Games', maker: 'First 4 Figures', scale: '1:4', imageCount: 3 },
  { name: 'Master Chief', category: 'Games', maker: 'Prime 1 Studio', scale: '1:4' },
  { name: 'Kratos and Atreus', category: 'Games', maker: 'Prime 1 Studio', scale: '1:4' },
  // Maker not known.
  { name: 'Geralt of Rivia', category: 'Games', scale: '1:6' },
  { name: 'Samus Aran', category: 'Games', maker: 'First 4 Figures', scale: '1:4' },
  { name: 'Sonic the Hedgehog', category: 'Games', maker: 'First 4 Figures', imageCount: 0 },
  { name: 'Xenomorph', category: 'Horror', maker: 'Prime 1 Studio', scale: '1:3', imageCount: 2 },
  { name: 'Predator', category: 'Horror', maker: 'Sideshow', scale: '1:4' },
  { name: 'Pennywise', category: 'Horror', maker: 'Iron Studios', scale: '1:10' },
  { name: 'Freddy Krueger', category: 'Horror', scale: '1:4' },
  // No category.
  { name: 'Gollum', maker: 'Weta Workshop', imageCount: 0 },
  { name: 'Gandalf the Grey', maker: 'Weta Workshop', scale: '1:6' },
  { name: 'Smaug', maker: 'Weta Workshop' },
];

const SEED_ITEMS: MockSeedItem[] = [
  // The first copy keeps every optional field empty.
  { entry: 'Iron Man Mark III', collection: 'Owned' },
  {
    entry: 'Spider-Man Premium Format',
    collection: 'Owned',
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 62500,
    purchasedAt: '2024-02-18',
    tags: ['Office'],
  },
  {
    entry: 'Black Panther Legacy Replica',
    collection: 'Owned',
    condition: ItemConditionUtil.MINT_IN_BOX,
    priceCents: 89900,
    purchasedAt: '2024-06-30',
    tags: ['In storage'],
  },
  {
    entry: 'Wonder Woman',
    collection: 'Owned',
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 42000,
    purchasedAt: '2023-09-09',
    tags: ['Display cabinet'],
  },
  {
    entry: 'Harley Quinn ARTFX',
    collection: 'Owned',
    quantity: 2,
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 14999,
    purchasedAt: '2021-12-20',
    tags: ['Office'],
  },
  {
    entry: 'The Mandalorian and Grogu',
    collection: 'Owned',
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 58000,
    purchasedAt: '2024-11-29',
    tags: ['Display cabinet'],
  },
  {
    entry: 'Ahsoka Tano ARTFX',
    collection: 'Owned',
    condition: ItemConditionUtil.MINT_IN_BOX,
    priceCents: 12999,
    purchasedAt: '2025-01-10',
    tags: ['In storage'],
  },
  {
    entry: 'Goku Ultra Instinct',
    collection: 'Owned',
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 69900,
    purchasedAt: '2023-07-14',
    tags: ['Display cabinet'],
    notes: 'Light-up base',
  },
  {
    entry: 'Naruto Uzumaki HQS',
    collection: 'Owned',
    condition: ItemConditionUtil.BOX_DAMAGED,
    priceCents: 52000,
    purchasedAt: '2022-05-02',
    tags: ['In storage'],
    notes: 'Shipping box crushed, statue fine',
  },
  {
    entry: 'Link Breath of the Wild',
    collection: 'Owned',
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 79999,
    purchasedAt: '2024-04-21',
    tags: ['Office'],
  },
  {
    entry: 'Xenomorph',
    collection: 'Owned',
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 129900,
    purchasedAt: '2025-03-08',
    tags: ['Display cabinet'],
  },
  {
    entry: 'Pennywise',
    collection: 'Owned',
    condition: ItemConditionUtil.OUT_OF_BOX,
    priceCents: 18999,
    purchasedAt: '2023-10-31',
    tags: ['Office', 'Display cabinet'],
  },
  {
    entry: 'Tanjiro Kamado',
    collection: 'Owned',
    quantity: 2,
    condition: ItemConditionUtil.MINT_IN_BOX,
    priceCents: 13999,
    purchasedAt: '2025-05-17',
    tags: ['In storage'],
    notes: 'One to keep sealed',
  },
  { entry: 'Gandalf the Grey', collection: 'Owned', priceCents: 34900 },
  { entry: 'Superman Man of Steel', collection: 'Wishlist', notes: 'Waiting for the next restock' },
  { entry: 'Darth Vader Premium Format', collection: 'Wishlist' },
  { entry: 'Monkey D. Luffy Gear 5', collection: 'Wishlist' },
  { entry: 'Master Chief', collection: 'Wishlist' },
  { entry: 'Samus Aran', collection: 'Wishlist' },
  { entry: 'Predator', collection: 'Wishlist', notes: 'Only under 600' },
  // Every entry has a copy (an entry exists only while it is in a collection): one plain item each for the rest.
  { entry: 'Batman Hush', collection: 'Owned' },
  { entry: 'Groot', collection: 'Owned' },
  { entry: 'Thanos Deluxe', collection: 'Owned' },
  { entry: 'Wolverine Premium Format', collection: 'Owned' },
  { entry: 'Doctor Strange', collection: 'Owned' },
  { entry: 'The Joker Premium Format', collection: 'Owned' },
  { entry: 'Batman Arkham Knight', collection: 'Owned' },
  { entry: 'Boba Fett Mythos', collection: 'Owned' },
  { entry: 'Stormtrooper', collection: 'Owned' },
  { entry: 'Unpainted Dragon Kit', collection: 'Owned' },
  { entry: 'Vegeta Super Saiyan', collection: 'Owned' },
  { entry: 'Saitama', collection: 'Owned' },
  { entry: 'Kratos and Atreus', collection: 'Owned' },
  { entry: 'Geralt of Rivia', collection: 'Owned' },
  { entry: 'Sonic the Hedgehog', collection: 'Owned' },
  { entry: 'Freddy Krueger', collection: 'Owned' },
  { entry: 'Gollum', collection: 'Owned' },
  { entry: 'Smaug', collection: 'Owned' },
];

type StatuesSeed = SectionSeedRows & {
  makers: MockManagedValueRow[];
  scales: MockManagedValueRow[];
  statues: MockStatueRow[];
};

export function createStatuesSeed(start: SectionSeedStart): StatuesSeed {
  const categories: MockCategoryRow[] = sectionValueRows(SectionUtil.STATUES, CATEGORY_NAMES, start.categoryId);
  const makers = sectionValueRows(SectionUtil.STATUES, MAKER_NAMES, 1);
  const scales = sectionValueRows(SectionUtil.STATUES, SCALE_NAMES, 1);
  const tags = sectionTagRows(SectionUtil.STATUES, TAG_NAMES, start.tagId);
  const seededStatues: MockStatueRow[] = SEED_STATUES.map((seed, index) => ({
    id: start.entryId + index,
    section: SectionUtil.STATUES,
    name: seed.name,
    categoryId: idOfName(categories, seed.category),
    makerId: idOfName(makers, seed.maker),
    scaleId: idOfName(scales, seed.scale),
    createdAt: seedEntryDate(SectionUtil.STATUES, index, SEED_STATUES.length),
    updatedAt: seedEntryDate(SectionUtil.STATUES, index, SEED_STATUES.length),
  }));
  const { entries, items, images } = sectionEntryRows(seededStatues, SEED_STATUES, SEED_ITEMS, tags, start);

  return { categories, makers, scales, tags, statues: entries, entries, items, images };
}
