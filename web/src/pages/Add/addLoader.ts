import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories, getAllCollections, getAllSeries, getAllTags } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';

// The pickers' options: categories and series for the form, collections (the default one ticked first) and tags.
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
