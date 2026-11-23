import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories, getAllManagedValues } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import { ManagedValueApiLists } from '@services/managedValueService/managedValueService';
import statueService from '@services/statueService/statueService';

// The statue with its images, and what its dropdowns offer.
export async function loader({ context, params }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);

  const [statue, categories, makers, scales] = await Promise.all([
    statueService.getStatue(Number(params.entryId)),
    getAllCategories(section),
    getAllManagedValues(ManagedValueApiLists.MAKERS, section),
    getAllManagedValues(ManagedValueApiLists.SCALES, section),
  ]);

  return { statue, options: { categories, makers, scales } };
}
