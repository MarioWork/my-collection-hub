import type { LoaderFunctionArgs } from 'react-router';
import { DEFAULT_FIRST_PAGE } from '@app-types/utility';
import { getAllCollections } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import collectionItemService, { ItemApiSearchFields } from '@services/collectionItemService/collectionItemService';
import { ENTRY_ITEMS_PAGE_SIZE } from '@utils/entryMembershipUtils';
import legoSetService from '@services/legoSetService/legoSetService';

// The set with its images, the section's collections (for the toggles) and its items (one per collection).
export async function loader({ context, params }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const legoSetId = Number(params.entryId);
  const pagination = { page: DEFAULT_FIRST_PAGE, size: ENTRY_ITEMS_PAGE_SIZE };

  const [legoSet, collections, itemsResponse] = await Promise.all([
    legoSetService.getLegoSet(legoSetId),
    getAllCollections(section),
    collectionItemService.getItems({
      pagination,
      [ItemApiSearchFields.ENTRY_ID]: String(legoSetId),
      [ItemApiSearchFields.SECTION]: section,
    }),
  ]);

  return { legoSet, collections, items: itemsResponse.data };
}
