import { http, HttpResponse } from 'msw/http';
import { BookFormatUtil, SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import { server, TEST_BASE_API_URL } from '@mocks/server';
import { defaultCollectionIdOf } from '@test-utils/mockRows';
import bookService, { BookApiSearchFields, BookApiSortingFields } from './bookService';
import { BookFieldsSchema } from './bookService.type';

const UNKNOWN_ID = 999;
const EMPTY_BOOK = {
  categoryId: null,
  authorId: null,
  seriesId: null,
  isbn: null,
  format: null,
  volumeNumber: null,
};

describe('getBooks', () => {
  it('sends the page, the sort and the filters under their wire names', async () => {
    let receivedQuery = new URLSearchParams();
    server.use(
      http.get(`${TEST_BASE_API_URL}/books`, ({ request }) => {
        receivedQuery = new URL(request.url).searchParams;

        return HttpResponse.json({ data: [], currentPage: 2, totalResultNumber: 0 });
      }),
    );

    await bookService.getBooks({
      pagination: { page: '2', size: '24' },
      sortingField: BookApiSortingFields.CREATION_DATE,
      direction: SortingDirectionUtil.DESC,
      [BookApiSearchFields.QUERY]: 'magic',
      [BookApiSearchFields.AUTHOR_ID]: '1',
      [BookApiSearchFields.SERIES_ID]: '2',
      [BookApiSearchFields.FORMAT]: BookFormatUtil.MANGA,
    });

    expect(Object.fromEntries(receivedQuery)).toEqual({
      page: '2',
      size: '24',
      sorting_fields: 'CREATION_DATE',
      direction: 'DESC',
      q: 'magic',
      authorId: '1',
      seriesId: '2',
      format: 'MANGA',
    });
  });
});

describe('addBook', () => {
  it('creates a book from only its name', async () => {
    const result = await bookService.addBook({
      name: 'Mort',
      ...EMPTY_BOOK,
      collectionIds: [defaultCollectionIdOf(SectionUtil.BOOKS)],
    });

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({ name: 'Mort', author: null, series: null, isbn: null, format: null });
  });

  it('returns the 400 envelope for an author of no book list', async () => {
    const result = await bookService.addBook({
      name: 'Mort',
      ...EMPTY_BOOK,
      authorId: UNKNOWN_ID,
      collectionIds: [defaultCollectionIdOf(SectionUtil.BOOKS)],
    });

    expect(result).toMatchObject({ success: false, error: { statusCode: 400 } });
  });

  it('returns the 409 envelope when another book has the ISBN', async () => {
    const result = await bookService.addBook({
      name: 'Copy',
      ...EMPTY_BOOK,
      isbn: '9780552124751',
      collectionIds: [defaultCollectionIdOf(SectionUtil.BOOKS)],
    });

    expect(result).toMatchObject({ success: false, error: { statusCode: 409 } });
  });
});

describe('BookFieldsSchema', () => {
  it('sends an ISBN typed with hyphens without them, and an empty one as null', async () => {
    const typed = await BookFieldsSchema.validate({ name: 'Mort', ...EMPTY_BOOK, isbn: '978-0-552-13106-6' });
    const empty = await BookFieldsSchema.validate({ name: 'Mort', ...EMPTY_BOOK, isbn: '  ' });

    expect(typed.isbn).toBe('9780552131066');
    expect(empty.isbn).toBeNull();
  });

  it('refuses an ISBN that is not 10 or 13 digits', async () => {
    await expect(BookFieldsSchema.validate({ name: 'Mort', ...EMPTY_BOOK, isbn: '12345' })).rejects.toThrow(
      'An ISBN is 10 or 13 digits',
    );
  });
});

describe('deleteBook', () => {
  it('sends force=true when asked and answers 404 for an unknown book', async () => {
    let receivedForce: string | null = null;
    server.events.on('request:start', ({ request }) => {
      receivedForce = new URL(request.url).searchParams.get('force');
    });

    const result = await bookService.deleteBook(UNKNOWN_ID, { force: true });

    server.events.removeAllListeners();
    expect(receivedForce).toBe('true');
    expect(result).toMatchObject({ success: false, error: { statusCode: 404 } });
  });
});
