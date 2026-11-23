import type { LoaderFunctionArgs } from 'react-router';
import { DEFAULT_FIRST_PAGE } from '@app-types/utility';
import { getAllCollections } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import collectionItemService, { ItemApiSearchFields } from '@services/collectionItemService/collectionItemService';
import { ENTRY_ITEMS_PAGE_SIZE } from '@utils/entryMembershipUtils';
import mediaService from '@services/mediaService/mediaService';

// The title with its images, the section's collections (for the toggles) and its items (one per collection).
export async function loader({ context, params }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const titleId = Number(params.entryId);
  const pagination = { page: DEFAULT_FIRST_PAGE, size: ENTRY_ITEMS_PAGE_SIZE };

  const [title, collections, itemsResponse] = await Promise.all([
    mediaService.getMediaTitle(titleId),
    getAllCollections(section),
    collectionItemService.getItems({
      pagination,
      [ItemApiSearchFields.ENTRY_ID]: String(titleId),
      [ItemApiSearchFields.SECTION]: section,
    }),
  ]);

  return { title, collections, items: itemsResponse.data };
}
