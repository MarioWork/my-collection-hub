import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories, getAllManagedValues, getAllSeries } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import { ManagedValueApiLists } from '@services/managedValueService/managedValueService';
import bookService from '@services/bookService/bookService';

// The book with its images, and what its dropdowns offer.
export async function loader({ context, params }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);

  const [book, categories, authors, series] = await Promise.all([
    bookService.getBook(Number(params.entryId)),
    getAllCategories(section),
    getAllManagedValues(ManagedValueApiLists.AUTHORS, section),
    getAllSeries(section),
  ]);

  return { book, options: { categories, authors, series } };
}
