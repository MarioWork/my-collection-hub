import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import legoSetService from '@services/legoSetService/legoSetService';

// The set with its photos, and the themes its dropdown offers.
export async function loader({ context, params }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);

  const [legoSet, categories] = await Promise.all([
    legoSetService.getLegoSet(Number(params.entryId)),
    getAllCategories(section),
  ]);

  return { legoSet, options: { categories } };
}
