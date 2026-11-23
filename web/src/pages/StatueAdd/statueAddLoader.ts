import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories, getAllCollections, getAllManagedValues } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import { ManagedValueApiLists } from '@services/managedValueService/managedValueService';

// What the Add form picks from: the section's categories, makers and scales, and its collections.
export async function loader({ context }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);

  const [categories, makers, scales, collections] = await Promise.all([
    getAllCategories(section),
    getAllManagedValues(ManagedValueApiLists.MAKERS, section),
    getAllManagedValues(ManagedValueApiLists.SCALES, section),
    getAllCollections(section),
  ]);

  return { options: { categories, makers, scales }, collections };
}
