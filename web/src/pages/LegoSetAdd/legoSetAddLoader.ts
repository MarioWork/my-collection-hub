import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories, getAllCollections } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';

// What the Add form picks from: the section's themes (its categories) and its collections.
export async function loader({ context }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);

  const [categories, collections] = await Promise.all([getAllCategories(section), getAllCollections(section)]);

  return { options: { categories }, collections };
}
