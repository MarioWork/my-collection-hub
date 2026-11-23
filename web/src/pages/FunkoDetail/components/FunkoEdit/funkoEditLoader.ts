import { getAllCategories, getAllCollections, getAllSeries, getAllTags } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import type { LoaderFunctionArgs } from 'react-router';
import { DEFAULT_FIRST_PAGE } from '@app-types/utility';
import collectionItemService, { ItemApiSearchFields } from '@services/collectionItemService/collectionItemService';
import funkoService from '@services/funkoService/funkoService';
import { ENTRY_ITEMS_PAGE_SIZE } from '@utils/entryMembershipUtils';

// The funko with its images, the form's options (categories, collections, tags) and the collections it is in now.
export async function loader({ context, params }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const funkoId = Number(params.entryId);
  const pagination = { page: DEFAULT_FIRST_PAGE, size: ENTRY_ITEMS_PAGE_SIZE };

  const [funko, categories, series, collections, tags, itemsResponse] = await Promise.all([
    funkoService.getFunko(funkoId),
    getAllCategories(section),
    getAllSeries(section),
    getAllCollections(section),
    getAllTags(section),
    collectionItemService.getItems({ pagination, [ItemApiSearchFields.ENTRY_ID]: String(funkoId) }),
  ]);

  return {
    funko,
    categories,
    series,
    collections,
    tags,
    items: itemsResponse.data,
  };
}
