// The Books section's seed rows. Mirrors api/prisma/seedData/books.ts, in the same order. Prices are
// illustrative, not a price guide.
import { BookFormatUtil, ItemConditionUtil, SectionUtil } from '@app-types/utility';
import type {
  MockBookRow,
  MockCategoryRow,
  MockManagedValueRow,
  MockSeedImageCount,
  MockSeedItem,
  MockSeriesRow,
  SectionSeedRows,
  SectionSeedStart,
} from './mockStore.type';
import { sectionEntryRows, sectionTagRows } from './mockSectionSeedUtils';
import { idOfName, sectionValueRows, seedEntryDate } from './mockStoreUtils';

type SeedBook = MockSeedImageCount & {
  name: string;
  category?: string;
  author?: string;
  series?: string;
  isbn?: string;
  format?: BookFormatUtil;
  volumeNumber?: number;
};

const CATEGORY_NAMES = ['Fantasy', 'Manga', 'Sci-fi', 'Comics', 'Classics', 'Non-fiction'];
const AUTHOR_NAMES = [
  'Terry Pratchett',
  'Eiichiro Oda',
  'Frank Herbert',
  'J.R.R. Tolkien',
  'Ursula K. Le Guin',
  'Brandon Sanderson',
  'Isaac Asimov',
  'Masashi Kishimoto',
  'Akira Toriyama',
  'Alan Moore',
  'Neil Gaiman',
  'Jane Austen',
  'Mary Shelley',
  'Yuval Noah Harari',
  'Stephen Hawking',
];
const SERIES_NAMES = [
  'Discworld',
  'One Piece',
  'Dune',
  'The Lord of the Rings',
  'Earthsea',
  'Mistborn',
  'Foundation',
  'Naruto',
  'Dragon Ball',
  'The Sandman',
];
const TAG_NAMES = ['Read', 'To read', 'Signed'];

const SEED_BOOKS: SeedBook[] = [
  {
    name: 'The Colour of Magic',
    category: 'Fantasy',
    author: 'Terry Pratchett',
    series: 'Discworld',
    isbn: '9780552124751',
    format: BookFormatUtil.PAPERBACK,
    volumeNumber: 1,
    imageCount: 2,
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
  // Only a name: no category, author, series, ISBN, format, volume or image.
  { name: 'Second-hand Atlas', imageCount: 0 },
  {
    name: 'Sourcery',
    category: 'Fantasy',
    author: 'Terry Pratchett',
    series: 'Discworld',
    format: BookFormatUtil.PAPERBACK,
    volumeNumber: 5,
  },
  {
    name: 'Equal Rites',
    category: 'Fantasy',
    author: 'Terry Pratchett',
    series: 'Discworld',
    format: BookFormatUtil.PAPERBACK,
    volumeNumber: 3,
  },
  {
    name: 'Mort',
    category: 'Fantasy',
    author: 'Terry Pratchett',
    series: 'Discworld',
    isbn: '9780552131063',
    format: BookFormatUtil.PAPERBACK,
    volumeNumber: 4,
    imageCount: 2,
  },
  {
    name: 'Guards! Guards!',
    category: 'Fantasy',
    author: 'Terry Pratchett',
    series: 'Discworld',
    format: BookFormatUtil.HARDCOVER,
    volumeNumber: 8,
    imageCount: 3,
  },
  {
    name: 'Small Gods',
    category: 'Fantasy',
    author: 'Terry Pratchett',
    series: 'Discworld',
    format: BookFormatUtil.PAPERBACK,
    volumeNumber: 13,
    imageCount: 0,
  },
  {
    name: 'Buggy the Clown',
    category: 'Manga',
    author: 'Eiichiro Oda',
    series: 'One Piece',
    format: BookFormatUtil.MANGA,
    volumeNumber: 2,
  },
  {
    name: "Don't Get Fooled Again",
    category: 'Manga',
    author: 'Eiichiro Oda',
    series: 'One Piece',
    format: BookFormatUtil.MANGA,
    volumeNumber: 3,
  },
  {
    name: 'Uzumaki Naruto',
    category: 'Manga',
    author: 'Masashi Kishimoto',
    series: 'Naruto',
    isbn: '9781569319000',
    format: BookFormatUtil.MANGA,
    volumeNumber: 1,
  },
  {
    name: 'The Worst Client',
    category: 'Manga',
    author: 'Masashi Kishimoto',
    series: 'Naruto',
    format: BookFormatUtil.MANGA,
    volumeNumber: 2,
  },
  {
    name: 'Bulma and Son Goku',
    category: 'Manga',
    author: 'Akira Toriyama',
    series: 'Dragon Ball',
    format: BookFormatUtil.MANGA,
    volumeNumber: 1,
    imageCount: 2,
  },
  {
    name: 'Dune Messiah',
    category: 'Sci-fi',
    author: 'Frank Herbert',
    series: 'Dune',
    isbn: '9780593098233',
    format: BookFormatUtil.PAPERBACK,
    volumeNumber: 2,
  },
  {
    name: 'Children of Dune',
    category: 'Sci-fi',
    author: 'Frank Herbert',
    series: 'Dune',
    format: BookFormatUtil.PAPERBACK,
    volumeNumber: 3,
  },
  {
    name: 'The Fellowship of the Ring',
    category: 'Fantasy',
    author: 'J.R.R. Tolkien',
    series: 'The Lord of the Rings',
    isbn: '9780547928210',
    format: BookFormatUtil.HARDCOVER,
    volumeNumber: 1,
  },
  {
    name: 'The Two Towers',
    category: 'Fantasy',
    author: 'J.R.R. Tolkien',
    series: 'The Lord of the Rings',
    format: BookFormatUtil.HARDCOVER,
    volumeNumber: 2,
  },
  {
    name: 'The Return of the King',
    category: 'Fantasy',
    author: 'J.R.R. Tolkien',
    series: 'The Lord of the Rings',
    format: BookFormatUtil.HARDCOVER,
    volumeNumber: 3,
  },
  {
    name: 'The Hobbit',
    category: 'Fantasy',
    author: 'J.R.R. Tolkien',
    isbn: '9780547928227',
    format: BookFormatUtil.PAPERBACK,
  },
  {
    name: 'A Wizard of Earthsea',
    category: 'Fantasy',
    author: 'Ursula K. Le Guin',
    series: 'Earthsea',
    isbn: '9780547773742',
    format: BookFormatUtil.PAPERBACK,
    volumeNumber: 1,
  },
  {
    name: 'The Left Hand of Darkness',
    category: 'Sci-fi',
    author: 'Ursula K. Le Guin',
    isbn: '9780441478125',
    format: BookFormatUtil.PAPERBACK,
  },
  {
    name: 'Mistborn: The Final Empire',
    category: 'Fantasy',
    author: 'Brandon Sanderson',
    series: 'Mistborn',
    isbn: '9780765350381',
    format: BookFormatUtil.PAPERBACK,
    volumeNumber: 1,
  },
  {
    name: 'The Well of Ascension',
    category: 'Fantasy',
    author: 'Brandon Sanderson',
    series: 'Mistborn',
    isbn: '9780765356130',
    format: BookFormatUtil.PAPERBACK,
    volumeNumber: 2,
  },
  {
    name: 'Foundation',
    category: 'Sci-fi',
    author: 'Isaac Asimov',
    series: 'Foundation',
    isbn: '9780553293357',
    format: BookFormatUtil.PAPERBACK,
    volumeNumber: 1,
  },
  {
    name: 'Foundation and Empire',
    category: 'Sci-fi',
    author: 'Isaac Asimov',
    series: 'Foundation',
    format: BookFormatUtil.PAPERBACK,
    volumeNumber: 2,
  },
  {
    name: 'I, Robot',
    category: 'Sci-fi',
    author: 'Isaac Asimov',
    isbn: '9780553382563',
    format: BookFormatUtil.HARDCOVER,
  },
  { name: 'Watchmen', category: 'Comics', author: 'Alan Moore', isbn: '9780930289232', format: BookFormatUtil.COMIC },
  { name: 'V for Vendetta', category: 'Comics', author: 'Alan Moore', format: BookFormatUtil.COMIC, imageCount: 0 },
  {
    name: 'Preludes & Nocturnes',
    category: 'Comics',
    author: 'Neil Gaiman',
    series: 'The Sandman',
    isbn: '9781563890116',
    format: BookFormatUtil.COMIC,
    volumeNumber: 1,
  },
  {
    name: "The Doll's House",
    category: 'Comics',
    author: 'Neil Gaiman',
    series: 'The Sandman',
    format: BookFormatUtil.COMIC,
    volumeNumber: 2,
  },
  {
    name: 'Good Omens',
    category: 'Fantasy',
    author: 'Neil Gaiman',
    isbn: '9780060853983',
    format: BookFormatUtil.PAPERBACK,
  },
  {
    name: 'American Gods',
    category: 'Fantasy',
    author: 'Neil Gaiman',
    isbn: '9780380973651',
    format: BookFormatUtil.HARDCOVER,
  },
  {
    name: 'Pride and Prejudice',
    category: 'Classics',
    author: 'Jane Austen',
    isbn: '9780141439518',
    format: BookFormatUtil.PAPERBACK,
  },
  {
    name: 'Frankenstein',
    category: 'Classics',
    author: 'Mary Shelley',
    isbn: '9780141439471',
    format: BookFormatUtil.PAPERBACK,
  },
  {
    name: 'Sapiens',
    category: 'Non-fiction',
    author: 'Yuval Noah Harari',
    isbn: '9780062316097',
    format: BookFormatUtil.HARDCOVER,
    imageCount: 2,
  },
  {
    name: 'A Brief History of Time',
    category: 'Non-fiction',
    author: 'Stephen Hawking',
    isbn: '9780553380163',
    format: BookFormatUtil.PAPERBACK,
  },
];

const SEED_ITEMS: MockSeedItem[] = [
  // The first copy keeps every optional field empty.
  { entry: 'The Colour of Magic', collection: 'Owned' },
  { entry: 'Sourcery', collection: 'Owned', priceCents: 899, purchasedAt: '2019-05-02', tags: ['Read'] },
  {
    entry: 'Mort',
    collection: 'Owned',
    priceCents: 999,
    purchasedAt: '2020-08-15',
    tags: ['Read'],
    notes: 'Favourite of the series',
  },
  {
    entry: 'Guards! Guards!',
    collection: 'Owned',
    condition: ItemConditionUtil.NEW,
    priceCents: 2499,
    purchasedAt: '2021-11-30',
    tags: ['Signed', 'Read'],
    notes: 'Signed at a convention',
  },
  { entry: 'Buggy the Clown', collection: 'Owned', priceCents: 999, purchasedAt: '2022-01-08', tags: ['Read'] },
  {
    entry: "Don't Get Fooled Again",
    collection: 'Owned',
    priceCents: 999,
    purchasedAt: '2022-02-19',
    tags: ['To read'],
  },
  {
    entry: 'Uzumaki Naruto',
    collection: 'Owned',
    quantity: 2,
    priceCents: 899,
    purchasedAt: '2018-06-23',
    tags: ['Read'],
    notes: 'Second copy to lend',
  },
  {
    entry: 'The Fellowship of the Ring',
    collection: 'Owned',
    condition: ItemConditionUtil.WORN,
    priceCents: 2999,
    purchasedAt: '2017-12-24',
    tags: ['Read'],
    notes: 'Slipcase torn',
  },
  { entry: 'The Hobbit', collection: 'Owned', priceCents: 1299, purchasedAt: '2016-09-03', tags: ['Read'] },
  {
    entry: 'Mistborn: The Final Empire',
    collection: 'Owned',
    priceCents: 1099,
    purchasedAt: '2023-03-14',
    tags: ['To read'],
  },
  { entry: 'Foundation', collection: 'Owned', priceCents: 999, purchasedAt: '2020-02-02', tags: ['Read'] },
  {
    entry: 'Watchmen',
    collection: 'Owned',
    quantity: 2,
    condition: ItemConditionUtil.GOOD,
    priceCents: 2499,
    purchasedAt: '2021-07-17',
    tags: ['Read'],
  },
  {
    entry: 'Preludes & Nocturnes',
    collection: 'Owned',
    priceCents: 1999,
    purchasedAt: '2024-05-25',
    tags: ['To read'],
  },
  { entry: 'Sapiens', collection: 'Owned', priceCents: 2299, purchasedAt: '2019-10-10', tags: ['Read'] },
  { entry: 'Pride and Prejudice', collection: 'Owned' },
  { entry: 'Small Gods', collection: 'Wishlist' },
  { entry: 'The Two Towers', collection: 'Wishlist' },
  { entry: 'The Return of the King', collection: 'Wishlist', notes: 'Match the hardcover set' },
  { entry: 'The Well of Ascension', collection: 'Wishlist' },
  { entry: 'Children of Dune', collection: 'Wishlist' },
  { entry: 'American Gods', collection: 'Wishlist' },
  // Every entry has a copy (an entry exists only while it is in a collection): one plain item each for the rest.
  { entry: 'Romance Dawn', collection: 'Owned' },
  { entry: 'Dune', collection: 'Owned' },
  { entry: 'Second-hand Atlas', collection: 'Owned' },
  { entry: 'Equal Rites', collection: 'Owned' },
  { entry: 'The Worst Client', collection: 'Owned' },
  { entry: 'Bulma and Son Goku', collection: 'Owned' },
  { entry: 'Dune Messiah', collection: 'Owned' },
  { entry: 'A Wizard of Earthsea', collection: 'Owned' },
  { entry: 'The Left Hand of Darkness', collection: 'Owned' },
  { entry: 'Foundation and Empire', collection: 'Owned' },
  { entry: 'I, Robot', collection: 'Owned' },
  { entry: 'V for Vendetta', collection: 'Owned' },
  { entry: "The Doll's House", collection: 'Owned' },
  { entry: 'Good Omens', collection: 'Owned' },
  { entry: 'Frankenstein', collection: 'Owned' },
  { entry: 'A Brief History of Time', collection: 'Owned' },
];

// Books also have series, numbered after Funko's.
type BooksSeedStart = SectionSeedStart & { seriesId: number };

type BooksSeed = SectionSeedRows & {
  authors: MockManagedValueRow[];
  series: MockSeriesRow[];
  books: MockBookRow[];
};

export function createBooksSeed(start: BooksSeedStart): BooksSeed {
  const categories: MockCategoryRow[] = sectionValueRows(SectionUtil.BOOKS, CATEGORY_NAMES, start.categoryId);
  const authors = sectionValueRows(SectionUtil.BOOKS, AUTHOR_NAMES, 1);
  const series: MockSeriesRow[] = sectionValueRows(SectionUtil.BOOKS, SERIES_NAMES, start.seriesId);
  const tags = sectionTagRows(SectionUtil.BOOKS, TAG_NAMES, start.tagId);
  const seededBooks: MockBookRow[] = SEED_BOOKS.map((seed, index) => ({
    id: start.entryId + index,
    section: SectionUtil.BOOKS,
    name: seed.name,
    categoryId: idOfName(categories, seed.category),
    authorId: idOfName(authors, seed.author),
    seriesId: idOfName(series, seed.series),
    isbn: seed.isbn ?? null,
    format: seed.format ?? null,
    volumeNumber: seed.volumeNumber ?? null,
    createdAt: seedEntryDate(SectionUtil.BOOKS, index, SEED_BOOKS.length),
    updatedAt: seedEntryDate(SectionUtil.BOOKS, index, SEED_BOOKS.length),
  }));
  const { entries, items, images } = sectionEntryRows(seededBooks, SEED_BOOKS, SEED_ITEMS, tags, start);

  return { categories, authors, series, tags, books: entries, entries, items, images };
}
