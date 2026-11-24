// The Games section's seed rows. Mirrors api/prisma/seedData/games.ts, in the same order. Prices are illustrative,
// not a price guide.
import { GameFormatUtil, ItemConditionUtil, SectionUtil } from '@app-types/utility';
import type {
  MockGameRow,
  MockManagedValueRow,
  MockSeedImageCount,
  MockSeedItem,
  SectionSeedRows,
  SectionSeedStart,
} from './mockStore.type';
import { sectionEntryRows, sectionTagRows } from './mockSectionSeedUtils';
import { idOfName, sectionValueRows, seedEntryDate } from './mockStoreUtils';

type SeedGame = MockSeedImageCount & {
  name: string;
  genre?: string;
  platform?: string;
  format?: GameFormatUtil;
  year?: number;
};

const GENRE_NAMES = ['Adventure', 'RPG', 'Platformer', 'Action', 'Shooter', 'Racing', 'Puzzle', 'Fighting'];
const PLATFORM_NAMES = [
  'PlayStation 5',
  'Switch',
  'PlayStation 4',
  'Xbox Series X',
  'Nintendo 64',
  'Game Boy',
  'PC',
  'Super Nintendo',
  'GameCube',
  'PlayStation',
  'Mega Drive',
];
const TAG_NAMES = ['Living room', 'Game shelf', 'Lent out'];

const { CARTRIDGE, DIGITAL_CODE, DISC } = GameFormatUtil;

const SEED_GAMES: SeedGame[] = [
  {
    name: 'The Legend of Zelda: Tears of the Kingdom',
    genre: 'Adventure',
    platform: 'Switch',
    format: CARTRIDGE,
    year: 2023,
    imageCount: 2,
  },
  { name: 'Super Mario 64', genre: 'Platformer', platform: 'Nintendo 64', format: CARTRIDGE, year: 1996 },
  {
    name: 'The Legend of Zelda: Ocarina of Time',
    genre: 'Adventure',
    platform: 'Nintendo 64',
    format: CARTRIDGE,
    year: 1998,
  },
  { name: 'Pokémon Red', genre: 'RPG', platform: 'Game Boy', format: CARTRIDGE, year: 1996 },
  { name: 'Elden Ring', genre: 'RPG', platform: 'PlayStation 5', format: DISC, year: 2022, imageCount: 2 },
  { name: 'God of War Ragnarök', genre: 'Action', platform: 'PlayStation 5', format: DISC, year: 2022 },
  { name: 'Final Fantasy VII Rebirth', genre: 'RPG', platform: 'PlayStation 5', format: DISC, year: 2024 },
  { name: 'The Last of Us Part II', genre: 'Action', platform: 'PlayStation 4', format: DISC, year: 2020 },
  { name: 'Halo Infinite', genre: 'Shooter', platform: 'Xbox Series X', format: DISC, year: 2021 },
  // A boxed PC copy that holds only a download code.
  { name: "Baldur's Gate 3", genre: 'RPG', platform: 'PC', format: DIGITAL_CODE, year: 2023, imageCount: 0 },
  { name: 'Super Mario Odyssey', genre: 'Platformer', platform: 'Switch', format: CARTRIDGE, year: 2017 },
  { name: 'Hollow Knight', genre: 'Platformer', platform: 'Switch', format: CARTRIDGE, year: 2018 },
  { name: 'Mario Kart 8 Deluxe', genre: 'Racing', platform: 'Switch', format: CARTRIDGE, year: 2017 },
  { name: 'Tetris', genre: 'Puzzle', platform: 'Game Boy', format: CARTRIDGE, year: 1989, imageCount: 2 },
  { name: 'Street Fighter II', genre: 'Fighting', platform: 'Super Nintendo', format: CARTRIDGE, year: 1992 },
  { name: 'Metroid Prime', genre: 'Action', platform: 'GameCube', format: DISC, year: 2002 },
  { name: 'Portal 2', genre: 'Puzzle', platform: 'PC', format: DIGITAL_CODE, year: 2011 },
  { name: 'Gran Turismo 7', genre: 'Racing', platform: 'PlayStation 5', format: DISC, year: 2022 },
  { name: 'Spyro the Dragon', genre: 'Platformer', platform: 'PlayStation', format: DISC, year: 1998 },
  { name: 'Sonic the Hedgehog', genre: 'Platformer', platform: 'Mega Drive', format: CARTRIDGE, year: 1991 },
  // No year: the year sort puts it last both ways.
  { name: 'Astro Bot', genre: 'Platformer', platform: 'PlayStation 5', format: DISC },
  // Format not noted.
  { name: 'Hades', genre: 'Action', platform: 'PC', year: 2020, imageCount: 0 },
  // Only a name: no genre, platform, format, year or image.
  { name: 'Unlabelled Cartridge', imageCount: 0 },
  { name: 'Doom', genre: 'Shooter', platform: 'PC', format: DIGITAL_CODE, year: 1993 },
  { name: 'Celeste', genre: 'Platformer', platform: 'Switch', format: CARTRIDGE, year: 2018 },
  { name: 'Stardew Valley', genre: 'RPG', platform: 'PC', format: DIGITAL_CODE, year: 2016 },
];

const SEED_ITEMS: MockSeedItem[] = [
  // The first copy keeps every optional field empty.
  { entry: 'The Legend of Zelda: Tears of the Kingdom', collection: 'Owned' },
  {
    entry: 'Super Mario 64',
    collection: 'Owned',
    condition: ItemConditionUtil.LOOSE,
    priceCents: 3500,
    purchasedAt: '2019-07-30',
    tags: ['Game shelf'],
    notes: 'Cartridge only',
  },
  {
    entry: 'Pokémon Red',
    collection: 'Owned',
    quantity: 2,
    condition: ItemConditionUtil.LOOSE,
    priceCents: 4000,
    purchasedAt: '2018-03-15',
    tags: ['Game shelf'],
  },
  {
    entry: 'Elden Ring',
    collection: 'Owned',
    condition: ItemConditionUtil.COMPLETE_IN_BOX,
    priceCents: 5999,
    purchasedAt: '2022-02-25',
    tags: ['Living room'],
  },
  {
    entry: 'God of War Ragnarök',
    collection: 'Owned',
    condition: ItemConditionUtil.COMPLETE_IN_BOX,
    priceCents: 6999,
    purchasedAt: '2022-11-09',
    tags: ['Living room', 'Lent out'],
  },
  {
    entry: 'Super Mario Odyssey',
    collection: 'Owned',
    condition: ItemConditionUtil.COMPLETE_IN_BOX,
    priceCents: 4999,
    purchasedAt: '2017-10-27',
    tags: ['Living room'],
  },
  {
    entry: 'Tetris',
    collection: 'Owned',
    condition: ItemConditionUtil.COMPLETE_IN_BOX,
    priceCents: 2500,
    purchasedAt: '2020-05-16',
    tags: ['Game shelf'],
  },
  {
    entry: 'Street Fighter II',
    collection: 'Owned',
    condition: ItemConditionUtil.LOOSE,
    priceCents: 1999,
    purchasedAt: '2021-09-03',
    tags: ['Game shelf'],
  },
  {
    entry: 'Gran Turismo 7',
    collection: 'Owned',
    condition: ItemConditionUtil.SEALED,
    priceCents: 3999,
    purchasedAt: '2024-11-29',
    tags: ['Living room'],
    notes: 'Still sealed',
  },
  { entry: 'Mario Kart 8 Deluxe', collection: 'Owned', priceCents: 4499 },
  { entry: 'Final Fantasy VII Rebirth', collection: 'Wishlist', notes: 'Wait for a sale' },
  { entry: 'Hollow Knight', collection: 'Wishlist' },
  { entry: 'Astro Bot', collection: 'Wishlist' },
  // Every entry has at least one copy (ADR 0005): the rest get a plain one.
  { entry: 'The Legend of Zelda: Ocarina of Time', collection: 'Owned' },
  { entry: 'The Last of Us Part II', collection: 'Owned' },
  { entry: 'Halo Infinite', collection: 'Owned' },
  { entry: "Baldur's Gate 3", collection: 'Owned' },
  { entry: 'Metroid Prime', collection: 'Owned' },
  { entry: 'Portal 2', collection: 'Owned' },
  { entry: 'Spyro the Dragon', collection: 'Owned' },
  { entry: 'Sonic the Hedgehog', collection: 'Owned' },
  { entry: 'Hades', collection: 'Owned' },
  { entry: 'Unlabelled Cartridge', collection: 'Owned' },
  { entry: 'Doom', collection: 'Owned' },
  { entry: 'Celeste', collection: 'Owned' },
  { entry: 'Stardew Valley', collection: 'Owned' },
];

type GamesSeed = SectionSeedRows & { platforms: MockManagedValueRow[]; games: MockGameRow[] };

export function createGamesSeed(start: SectionSeedStart): GamesSeed {
  const categories = sectionValueRows(SectionUtil.GAMES, GENRE_NAMES, start.categoryId);
  const platforms = sectionValueRows(SectionUtil.GAMES, PLATFORM_NAMES, 1);
  const tags = sectionTagRows(SectionUtil.GAMES, TAG_NAMES, start.tagId);
  const seededGames: MockGameRow[] = SEED_GAMES.map((seed, index) => ({
    id: start.entryId + index,
    section: SectionUtil.GAMES,
    name: seed.name,
    categoryId: idOfName(categories, seed.genre),
    platformId: idOfName(platforms, seed.platform),
    format: seed.format ?? null,
    year: seed.year ?? null,
    createdAt: seedEntryDate(SectionUtil.GAMES, index, SEED_GAMES.length),
    updatedAt: seedEntryDate(SectionUtil.GAMES, index, SEED_GAMES.length),
  }));
  const { entries, items, images } = sectionEntryRows(seededGames, SEED_GAMES, SEED_ITEMS, tags, start);

  return { categories, platforms, tags, games: entries, entries, items, images };
}
