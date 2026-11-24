import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories, getAllCollections, getAllSeries, getAllTags } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import funkoService from '@services/funkoService/funkoService';
import { getEntryItems } from '@utils/entryMembershipUtils';

// The funko with its images, the form's options (categories, collections, tags) and the collections it is in now.
export async function loader({ context, params }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const funkoId = Number(params.entryId);

  const [funko, categories, series, collections, tags] = await Promise.all([
    funkoService.getFunko(funkoId),
    getAllCategories(section),
    getAllSeries(section),
    getAllCollections(section),
    getAllTags(section),
  ]);
  const items = await getEntryItems(funko);

  return { funko, categories, series, collections, tags, items };
}
