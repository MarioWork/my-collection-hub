import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories, getAllCollections, getAllSeries, getAllTags } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';

// The pickers' options: categories for the form, collections and tags for the destination header.
export async function loader({ context }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const [categories, series, collections, tags] = await Promise.all([
    getAllCategories(section),
    getAllSeries(section),
    getAllCollections(section),
    getAllTags(section),
  ]);

  return {
    categories,
    series,
    collections,
    tags,
  };
}
