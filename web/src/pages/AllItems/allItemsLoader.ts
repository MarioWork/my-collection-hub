import { getAllCategories, getAllCollections, getAllTags } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import type { LoaderFunctionArgs } from 'react-router';
import collectionItemService, { ItemApiSearchFields } from '@services/collectionItemService/collectionItemService';
import { readItemListState } from '@utils/itemListUtils';

export async function loader({ context, request }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const state = readItemListState(new URL(request.url).searchParams);

  const [itemsResponse, categories, tags, collections] = await Promise.all([
    collectionItemService.getItems({ ...state.fields, [ItemApiSearchFields.SECTION]: section }),
    getAllCategories(section),
    getAllTags(section),
    getAllCollections(section),
  ]);

  return {
    itemsResponse,
    categories,
    tags,
    collections,
    sort: state.sort,
    page: state.page,
    pageSize: state.pageSize,
  };
}
