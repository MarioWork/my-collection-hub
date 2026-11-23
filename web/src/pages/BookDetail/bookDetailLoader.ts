import type { LoaderFunctionArgs } from 'react-router';
import { DEFAULT_FIRST_PAGE } from '@app-types/utility';
import { getAllCollections } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import collectionItemService, { ItemApiSearchFields } from '@services/collectionItemService/collectionItemService';
import bookService from '@services/bookService/bookService';

// An entry sits in each collection at most once, so this many items is every one it can have.
const BOOK_ITEMS_PAGE_SIZE = '100';

// The book with its photos, the section's collections (for the toggles) and its items (one per collection).
export async function loader({ context, params }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const bookId = Number(params.entryId);
  const pagination = { page: DEFAULT_FIRST_PAGE, size: BOOK_ITEMS_PAGE_SIZE };

  const [book, collections, itemsResponse] = await Promise.all([
    bookService.getBook(bookId),
    getAllCollections(section),
    collectionItemService.getItems({
      pagination,
      [ItemApiSearchFields.ENTRY_ID]: String(bookId),
      [ItemApiSearchFields.SECTION]: section,
    }),
  ]);

  return { book, collections, items: itemsResponse.data };
}
