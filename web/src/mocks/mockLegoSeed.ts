// The Lego section's seed rows. Mirrors api/prisma/seedData/lego.ts, in the same order. Prices are illustrative,
// not a price guide.
import { ItemConditionUtil, SectionUtil } from '@app-types/utility';
import type {
  MockLegoSetRow,
  MockSeedImageCount,
  MockSeedItem,
  SectionSeedRows,
  SectionSeedStart,
} from './mockStore.type';
import { sectionEntryRows, sectionTagRows } from './mockSectionSeedUtils';
import { idOfName, sectionValueRows, seedEntryDate } from './mockStoreUtils';

type SeedLegoSet = MockSeedImageCount & {
  name: string;
  theme?: string;
  setNumber?: string;
  pieceCount?: number;
  year?: number;
};

const THEME_NAMES = ['Star Wars', 'Icons', 'Botanicals', 'Technic', 'Ideas', 'Harry Potter', 'City', 'Architecture'];
const TAG_NAMES = ['On display', 'In storage', 'Parted out'];

const SEED_LEGO_SETS: SeedLegoSet[] = [
  {
    name: 'Millennium Falcon',
    theme: 'Star Wars',
    setNumber: '75192',
    pieceCount: 7541,
    year: 2017,
    imageCount: 2,
  },
  { name: 'Titanic', theme: 'Icons', setNumber: '10294-1', pieceCount: 9090, year: 2021, imageCount: 3 },
  { name: 'Bonsai Tree', theme: 'Botanicals', setNumber: '10281', pieceCount: 878, year: 2021 },
  // Loose bricks, with no set number or year: the set number and year sorts put it last both ways.
  { name: 'Loose Bricks', imageCount: 0 },
  // A tub of parts: a piece count, no set number, year or image.
  { name: 'Bucket of Mixed Parts', pieceCount: 1500, imageCount: 0 },
  { name: 'AT-AT', theme: 'Star Wars', setNumber: '75313', pieceCount: 6785, year: 2021, imageCount: 2 },
  { name: 'Imperial Star Destroyer', theme: 'Star Wars', setNumber: '75252', pieceCount: 4784, year: 2019 },
  { name: 'Razor Crest', theme: 'Star Wars', setNumber: '75331', pieceCount: 6187, year: 2022 },
  {
    name: 'Venator-Class Republic Attack Cruiser',
    theme: 'Star Wars',
    setNumber: '75367',
    pieceCount: 5374,
    year: 2023,
  },
  { name: 'X-Wing Starfighter', theme: 'Star Wars', setNumber: '75355', pieceCount: 1949, year: 2023 },
  { name: 'R2-D2', theme: 'Star Wars', setNumber: '75308', pieceCount: 2314, year: 2021 },
  { name: 'Eiffel Tower', theme: 'Icons', setNumber: '10307', pieceCount: 10001, year: 2022, imageCount: 2 },
  { name: 'Colosseum', theme: 'Icons', setNumber: '10276', pieceCount: 9036, year: 2020 },
  { name: 'Back to the Future Time Machine', theme: 'Icons', setNumber: '10300', pieceCount: 1872, year: 2022 },
  { name: 'Orchid', theme: 'Botanicals', setNumber: '10311', pieceCount: 608, year: 2022 },
  { name: 'Flower Bouquet', theme: 'Botanicals', setNumber: '10280', pieceCount: 756, year: 2021 },
  { name: 'Wildflower Bouquet', theme: 'Botanicals', setNumber: '10313', pieceCount: 939, year: 2023 },
  { name: 'Lamborghini Sián FKP 37', theme: 'Technic', setNumber: '42115', pieceCount: 3696, year: 2020 },
  { name: 'Bugatti Chiron', theme: 'Technic', setNumber: '42083', pieceCount: 3599, year: 2018 },
  { name: 'Liebherr Crawler Crane LR 13000', theme: 'Technic', setNumber: '42146', pieceCount: 2883, year: 2023 },
  { name: 'Land Rover Defender', theme: 'Technic', setNumber: '42110', pieceCount: 2573, year: 2019 },
  { name: 'Saturn V', theme: 'Ideas', setNumber: '21309', pieceCount: 1969, year: 2017, imageCount: 2 },
  { name: 'Typewriter', theme: 'Ideas', setNumber: '21327', pieceCount: 2079, year: 2021 },
  { name: 'Tree House', theme: 'Ideas', setNumber: '21318', pieceCount: 3036, year: 2019 },
  { name: 'The Office', theme: 'Ideas', setNumber: '21336', pieceCount: 1164, year: 2022, imageCount: 0 },
  { name: 'Medieval Blacksmith', theme: 'Ideas', setNumber: '21325', pieceCount: 2164, year: 2021 },
  {
    name: 'Hogwarts Castle',
    theme: 'Harry Potter',
    setNumber: '71043',
    pieceCount: 6020,
    year: 2018,
    imageCount: 2,
  },
  { name: 'Diagon Alley', theme: 'Harry Potter', setNumber: '75978', pieceCount: 5544, year: 2020 },
  { name: 'Hogwarts Express', theme: 'Harry Potter', setNumber: '76405', pieceCount: 5129, year: 2022 },
  { name: 'Fire Station', theme: 'City', setNumber: '60320', pieceCount: 540, year: 2022 },
  { name: 'Police Station', theme: 'City', setNumber: '60316', pieceCount: 668, year: 2022, imageCount: 0 },
  { name: 'Taj Mahal', theme: 'Architecture', setNumber: '21056', pieceCount: 2022, year: 2021 },
  { name: 'Statue of Liberty', theme: 'Architecture', setNumber: '21042', pieceCount: 1685, year: 2018 },
  { name: 'Great Pyramid of Giza', theme: 'Architecture', setNumber: '21058', pieceCount: 1476, year: 2022 },
  { name: 'Notre-Dame de Paris', theme: 'Architecture', setNumber: '21061', pieceCount: 4383, year: 2024 },
  // No theme.
  { name: 'Ninjago City Gardens', setNumber: '71741', pieceCount: 5685, year: 2021 },
  { name: 'Space Shuttle Discovery', setNumber: '10283', pieceCount: 2354, year: 2021 },
  // A home-made build: a piece count, nothing else.
  { name: 'Castle MOC', pieceCount: 1200 },
];

const SEED_ITEMS: MockSeedItem[] = [
  // The first copy keeps every optional field empty.
  { entry: 'Millennium Falcon', collection: 'Owned' },
  {
    entry: 'AT-AT',
    collection: 'Owned',
    condition: ItemConditionUtil.SEALED,
    priceCents: 79999,
    purchasedAt: '2022-11-25',
    tags: ['In storage'],
  },
  {
    entry: 'Razor Crest',
    collection: 'Owned',
    condition: ItemConditionUtil.COMPLETE,
    priceCents: 59999,
    purchasedAt: '2022-10-03',
    tags: ['On display'],
  },
  {
    entry: 'X-Wing Starfighter',
    collection: 'Owned',
    condition: ItemConditionUtil.COMPLETE,
    priceCents: 23999,
    purchasedAt: '2023-05-04',
    tags: ['On display'],
  },
  {
    entry: 'Eiffel Tower',
    collection: 'Owned',
    condition: ItemConditionUtil.SEALED,
    priceCents: 62999,
    purchasedAt: '2023-11-24',
    tags: ['In storage'],
  },
  {
    entry: 'Orchid',
    collection: 'Owned',
    quantity: 2,
    condition: ItemConditionUtil.COMPLETE,
    priceCents: 4999,
    purchasedAt: '2023-02-10',
    tags: ['On display'],
    notes: 'One was a gift',
  },
  {
    entry: 'Lamborghini Sián FKP 37',
    collection: 'Owned',
    condition: ItemConditionUtil.COMPLETE,
    priceCents: 37999,
    purchasedAt: '2020-07-11',
    tags: ['On display'],
  },
  {
    entry: 'Land Rover Defender',
    collection: 'Owned',
    condition: ItemConditionUtil.COMPLETE,
    priceCents: 15999,
    purchasedAt: '2020-01-18',
    tags: ['Parted out'],
    notes: 'Parts used for a custom build',
  },
  {
    entry: 'Saturn V',
    collection: 'Owned',
    condition: ItemConditionUtil.COMPLETE,
    priceCents: 11999,
    purchasedAt: '2017-08-05',
    tags: ['On display'],
  },
  {
    entry: 'Tree House',
    collection: 'Owned',
    condition: ItemConditionUtil.SEALED,
    priceCents: 19999,
    purchasedAt: '2019-09-14',
    tags: ['In storage'],
    notes: 'Dented box, bags sealed',
  },
  {
    entry: 'Hogwarts Castle',
    collection: 'Owned',
    condition: ItemConditionUtil.COMPLETE,
    priceCents: 39999,
    purchasedAt: '2019-12-24',
    tags: ['On display'],
  },
  {
    entry: 'Fire Station',
    collection: 'Owned',
    quantity: 2,
    condition: ItemConditionUtil.INCOMPLETE,
    priceCents: 6999,
    purchasedAt: '2022-06-18',
    tags: ['Parted out'],
  },
  {
    entry: 'Taj Mahal',
    collection: 'Owned',
    condition: ItemConditionUtil.SEALED,
    priceCents: 11999,
    purchasedAt: '2021-06-01',
    tags: ['In storage'],
  },
  {
    entry: 'Statue of Liberty',
    collection: 'Owned',
    condition: ItemConditionUtil.COMPLETE,
    priceCents: 10999,
    purchasedAt: '2018-08-12',
    tags: ['On display', 'Parted out'],
  },
  { entry: 'Castle MOC', collection: 'Owned', notes: 'Built from the loose bricks' },
  { entry: 'Venator-Class Republic Attack Cruiser', collection: 'Wishlist', notes: 'Retiring soon' },
  { entry: 'Colosseum', collection: 'Wishlist' },
  { entry: 'Notre-Dame de Paris', collection: 'Wishlist' },
  { entry: 'Hogwarts Express', collection: 'Wishlist' },
  { entry: 'Typewriter', collection: 'Wishlist' },
  { entry: 'Wildflower Bouquet', collection: 'Wishlist' },
  // Every entry has a copy (an entry exists only while it is in a collection): one plain item each for the rest.
  { entry: 'Titanic', collection: 'Owned' },
  { entry: 'Bonsai Tree', collection: 'Owned' },
  { entry: 'Loose Bricks', collection: 'Owned' },
  { entry: 'Bucket of Mixed Parts', collection: 'Owned' },
  { entry: 'Imperial Star Destroyer', collection: 'Owned' },
  { entry: 'R2-D2', collection: 'Owned' },
  { entry: 'Back to the Future Time Machine', collection: 'Owned' },
  { entry: 'Flower Bouquet', collection: 'Owned' },
  { entry: 'Bugatti Chiron', collection: 'Owned' },
  { entry: 'Liebherr Crawler Crane LR 13000', collection: 'Owned' },
  { entry: 'The Office', collection: 'Owned' },
  { entry: 'Medieval Blacksmith', collection: 'Owned' },
  { entry: 'Diagon Alley', collection: 'Owned' },
  { entry: 'Police Station', collection: 'Owned' },
  { entry: 'Great Pyramid of Giza', collection: 'Owned' },
  { entry: 'Ninjago City Gardens', collection: 'Owned' },
  { entry: 'Space Shuttle Discovery', collection: 'Owned' },
];

type LegoSeed = SectionSeedRows & { legoSets: MockLegoSetRow[] };

export function createLegoSeed(start: SectionSeedStart): LegoSeed {
  const categories = sectionValueRows(SectionUtil.LEGO, THEME_NAMES, start.categoryId);
  const tags = sectionTagRows(SectionUtil.LEGO, TAG_NAMES, start.tagId);
  const seededSets: MockLegoSetRow[] = SEED_LEGO_SETS.map((seed, index) => ({
    id: start.entryId + index,
    section: SectionUtil.LEGO,
    name: seed.name,
    categoryId: idOfName(categories, seed.theme),
    setNumber: seed.setNumber ?? null,
    pieceCount: seed.pieceCount ?? null,
    year: seed.year ?? null,
    createdAt: seedEntryDate(SectionUtil.LEGO, index, SEED_LEGO_SETS.length),
    updatedAt: seedEntryDate(SectionUtil.LEGO, index, SEED_LEGO_SETS.length),
  }));
  const { entries, items, images } = sectionEntryRows(seededSets, SEED_LEGO_SETS, SEED_ITEMS, tags, start);

  return { categories, tags, legoSets: entries, entries, items, images };
}
