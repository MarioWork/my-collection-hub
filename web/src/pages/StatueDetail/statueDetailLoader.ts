import type { LoaderFunctionArgs } from 'react-router';
import { DEFAULT_FIRST_PAGE } from '@app-types/utility';
import { getAllCollections } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import collectionItemService, { ItemApiSearchFields } from '@services/collectionItemService/collectionItemService';
import statueService from '@services/statueService/statueService';

// An entry sits in each collection at most once, so this many items is every one it can have.
const STATUE_ITEMS_PAGE_SIZE = '100';

// The statue with its photos, the section's collections (for the toggles) and its items (one per collection).
export async function loader({ context, params }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const statueId = Number(params.entryId);
  const pagination = { page: DEFAULT_FIRST_PAGE, size: STATUE_ITEMS_PAGE_SIZE };

  const [statue, collections, itemsResponse] = await Promise.all([
    statueService.getStatue(statueId),
    getAllCollections(section),
    collectionItemService.getItems({
      pagination,
      [ItemApiSearchFields.ENTRY_ID]: String(statueId),
      [ItemApiSearchFields.SECTION]: section,
    }),
  ]);

  return { statue, collections, items: itemsResponse.data };
}
