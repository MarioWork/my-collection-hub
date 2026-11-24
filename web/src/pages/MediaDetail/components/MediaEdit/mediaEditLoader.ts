import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import mediaService from '@services/mediaService/mediaService';

// The title with its images, and what its dropdowns offer.
export async function loader({ context, params }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);

  const [title, categories] = await Promise.all([
    mediaService.getMediaTitle(Number(params.entryId)),
    getAllCategories(section),
  ]);

  return { title, options: { categories } };
}
