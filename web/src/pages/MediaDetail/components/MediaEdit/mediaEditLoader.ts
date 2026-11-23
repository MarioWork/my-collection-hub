import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories, getAllManagedValues } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import { ManagedValueApiLists } from '@services/managedValueService/managedValueService';
import mediaService from '@services/mediaService/mediaService';

// The title with its images, and what its dropdowns offer.
export async function loader({ context, params }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);

  const [title, categories, platforms] = await Promise.all([
    mediaService.getMediaTitle(Number(params.entryId)),
    getAllCategories(section),
    getAllManagedValues(ManagedValueApiLists.PLATFORMS, section),
  ]);

  return { title, options: { categories, platforms } };
}
