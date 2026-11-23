import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories, getAllCollections, getAllManagedValues, getAllSeries, getAllTags } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import { ManagedValueApiLists } from '@services/managedValueService/managedValueService';
import bookService from '@services/bookService/bookService';
import { readBookListState } from './bookListUtils';

// One page of books for the URL's search, filters and sort, and every option the filters offer.
export async function loader({ context, request }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const state = readBookListState(new URL(request.url).searchParams);

  const [booksResponse, categories, collections, tags, authors, series] = await Promise.all([
    bookService.getBooks(state.fields),
    getAllCategories(section),
    getAllCollections(section),
    getAllTags(section),
    getAllManagedValues(ManagedValueApiLists.AUTHORS, section),
    getAllSeries(section),
  ]);

  return {
    booksResponse,
    options: { categories, collections, tags, authors, series },
    sort: state.sort,
    page: state.page,
    pageSize: state.pageSize,
  };
}
