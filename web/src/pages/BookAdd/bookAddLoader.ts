import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories, getAllCollections, getAllManagedValues, getAllSeries } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import { ManagedValueApiLists } from '@services/managedValueService/managedValueService';

// What the Add form picks from: the section's categories, authors and series, and its collections.
export async function loader({ context }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);

  const [categories, authors, series, collections] = await Promise.all([
    getAllCategories(section),
    getAllManagedValues(ManagedValueApiLists.AUTHORS, section),
    getAllSeries(section),
    getAllCollections(section),
  ]);

  return { options: { categories, authors, series }, collections };
}
