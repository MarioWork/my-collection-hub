import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories, getAllCollections, getAllManagedValues } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import { ManagedValueApiLists } from '@services/managedValueService/managedValueService';

// What the Add form picks from: the section's genres (categories) and platforms, and its collections.
export async function loader({ context }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);

  const [categories, platforms, collections] = await Promise.all([
    getAllCategories(section),
    getAllManagedValues(ManagedValueApiLists.PLATFORMS, section),
    getAllCollections(section),
  ]);

  return { options: { categories, platforms }, collections };
}
