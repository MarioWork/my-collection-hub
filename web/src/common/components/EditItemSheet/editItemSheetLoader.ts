import type { LoaderFunctionArgs } from 'react-router';
import { getAllTags } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import collectionItemService from '@services/collectionItemService/collectionItemService';

// The item and the tag options.
export async function loader({ context, params }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const [item, tags] = await Promise.all([
    collectionItemService.getCollectionItem(Number(params.collectionId), Number(params.itemId)),
    getAllTags(section),
  ]);

  return { item, tags };
}
