// The Books section's seed rows. Mirrors the books in api/prisma/seed.ts, in the same order.
import { BookFormatUtil, SectionUtil } from '@app-types/utility';
import { DEFAULT_CURRENCY } from '@utils/moneyUtils';
import type {
  MockBookRow,
  MockCategoryRow,
  MockItemRow,
  MockManagedValueRow,
  MockNamedRow,
  MockSeriesRow,
} from './mockStore.type';
import { mockDate } from './mockStoreUtils';

const CATEGORY_NAMES = ['Fantasy', 'Manga'];
const AUTHOR_NAMES = ['Terry Pratchett', 'Eiichiro Oda', 'Frank Herbert'];
const SERIES_NAMES = ['Discworld', 'One Piece'];

type SeedBook = {
  name: string;
  category?: string;
  author?: string;
  series?: string;
  isbn?: string;
  format?: BookFormatUtil;
  volumeNumber?: number;
  isOwned?: boolean;
};

const SEED_BOOKS: SeedBook[] = [
  {
    name: 'The Colour of Magic',
    category: 'Fantasy',
    author: 'Terry Pratchett',
    series: 'Discworld',
    isbn: '9780552124751',
    format: BookFormatUtil.PAPERBACK,
    volumeNumber: 1,
    isOwned: true,
  },
  {
    name: 'Romance Dawn',
    category: 'Manga',
    author: 'Eiichiro Oda',
    series: 'One Piece',
    isbn: '9781569319017',
    format: BookFormatUtil.MANGA,
    volumeNumber: 1,
  },
  { name: 'Dune', author: 'Frank Herbert', format: BookFormatUtil.HARDCOVER },
];

// Where the books' rows start, after the other tables' own rows (the funkos' and the statues').
type BooksSeedStart = {
  entryId: number;
  categoryId: number;
  seriesId: number;
  itemId: number;
  ownedCollectionId: number;
  // The books were added after the statues, as in the API's seed: their dates come after.
  dateIndex: number;
};

type BooksSeed = {
  categories: MockCategoryRow[];
  authors: MockManagedValueRow[];
  series: MockSeriesRow[];
  books: MockBookRow[];
  items: MockItemRow[];
};

function valueRows(names: string[], firstId: number): MockManagedValueRow[] {
  return names.map((name, index) => ({
    id: firstId + index,
    section: SectionUtil.BOOKS,
    name,
    createdAt: mockDate(index),
    updatedAt: mockDate(index),
  }));
}

function idOf(rows: MockNamedRow[], name: string | undefined): number | null {
  return rows.find((row) => row.name === name)?.id ?? null;
}

export function createBooksSeed(start: BooksSeedStart): BooksSeed {
  const categories: MockCategoryRow[] = valueRows(CATEGORY_NAMES, start.categoryId);
  const authors = valueRows(AUTHOR_NAMES, 1);
  const series: MockSeriesRow[] = valueRows(SERIES_NAMES, start.seriesId);
  const books: MockBookRow[] = SEED_BOOKS.map((seed, index) => ({
    id: start.entryId + index,
    section: SectionUtil.BOOKS,
    name: seed.name,
    categoryId: idOf(categories, seed.category),
    authorId: idOf(authors, seed.author),
    seriesId: idOf(series, seed.series),
    isbn: seed.isbn ?? null,
    format: seed.format ?? null,
    volumeNumber: seed.volumeNumber ?? null,
    createdAt: mockDate(start.dateIndex + index),
    updatedAt: mockDate(start.dateIndex + index),
  }));
  const owned = books.filter((_, index) => SEED_BOOKS[index]?.isOwned === true);
  const items: MockItemRow[] = owned.map((book, index) => ({
    id: start.itemId + index,
    collectionId: start.ownedCollectionId,
    entryId: book.id,
    quantity: 1,
    condition: null,
    purchasePriceCents: null,
    purchaseCurrency: DEFAULT_CURRENCY,
    purchasedAt: null,
    notes: null,
    tagIds: [],
    createdAt: book.createdAt,
    updatedAt: book.updatedAt,
  }));

  return { categories, authors, series, books, items };
}
