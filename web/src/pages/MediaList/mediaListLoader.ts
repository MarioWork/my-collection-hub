import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories, getAllCollections, getAllManagedValues, getAllTags } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import { ManagedValueApiLists } from '@services/managedValueService/managedValueService';
import mediaService from '@services/mediaService/mediaService';
import { readMediaListState } from './mediaListUtils';

// One page of titles for the URL's search, filters and sort, and every option the filters offer.
export async function loader({ context, request }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const state = readMediaListState(new URL(request.url).searchParams);

  const [titlesResponse, categories, collections, tags, platforms] = await Promise.all([
    mediaService.getMediaTitles(state.fields),
    getAllCategories(section),
    getAllCollections(section),
    getAllTags(section),
    getAllManagedValues(ManagedValueApiLists.PLATFORMS, section),
  ]);

  return {
    titlesResponse,
    options: { categories, collections, tags, platforms },
    sort: state.sort,
    page: state.page,
    pageSize: state.pageSize,
  };
}
