// The book list's filters, as the API applies them before paging: its list and the global search use them.
import { filterEntries, isOneOf, nameOf, type MockEntryFilterFields } from '@mocks/mockEntryFilters';
import { idList, valueList } from '@mocks/mockListUtils';
import { mockStore } from '@mocks/mockStore';
import type { MockBookRow } from '@mocks/mockStore.type';
import { BookApiSearchFields } from '@services/bookService/bookService';
import { normalizeIsbn } from '@utils/bookUtils';

const SHARED_FILTER_FIELDS: MockEntryFilterFields = {
  query: BookApiSearchFields.QUERY,
  categoryId: BookApiSearchFields.CATEGORY_ID,
  collectionId: BookApiSearchFields.COLLECTION_ID,
  tagId: BookApiSearchFields.TAG_ID,
  hasTags: BookApiSearchFields.HAS_TAGS,
  hasImages: BookApiSearchFields.HAS_IMAGES,
};

// What a search word may hit in a book, besides the shared fields: its author and its series.
function bookNames(book: MockBookRow): string[] {
  return [nameOf(mockStore.authors, book.authorId), nameOf(mockStore.series, book.seriesId)];
}

// A word hits the ISBN typed with hyphens or not, like the API ("978-0-552" finds 9780552...).
function matchesIsbn(book: MockBookRow, word: string): boolean {
  const isbnPart = normalizeIsbn(word);

  return isbnPart.length > 0 && (book.isbn ?? '').includes(isbnPart);
}

// The filters the API applies before paging: the shared ones, then author, series and format.
export function filterBooks(params: URLSearchParams): MockBookRow[] {
  const authorIds = idList(params.get(BookApiSearchFields.AUTHOR_ID));
  const seriesIds = idList(params.get(BookApiSearchFields.SERIES_ID));
  const formats = valueList(params.get(BookApiSearchFields.FORMAT));

  return filterEntries(mockStore.books, params, SHARED_FILTER_FIELDS, bookNames, matchesIsbn)
    .filter((book) => isOneOf(book.authorId, authorIds))
    .filter((book) => isOneOf(book.seriesId, seriesIds))
    .filter((book) => isOneOf(book.format, formats));
}
