import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories, getAllCollections, getAllManagedValues, getAllTags } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import { ManagedValueApiLists } from '@services/managedValueService/managedValueService';
import statueService from '@services/statueService/statueService';
import { readStatueListState } from './statueListUtils';

// One page of statues for the URL's search, filters and sort, and every option the filters offer.
export async function loader({ context, request }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const state = readStatueListState(new URL(request.url).searchParams);

  const [statuesResponse, categories, collections, tags, makers, scales] = await Promise.all([
    statueService.getStatues(state.fields),
    getAllCategories(section),
    getAllCollections(section),
    getAllTags(section),
    getAllManagedValues(ManagedValueApiLists.MAKERS, section),
    getAllManagedValues(ManagedValueApiLists.SCALES, section),
  ]);

  return {
    statuesResponse,
    options: { categories, collections, tags, makers, scales },
    sort: state.sort,
    page: state.page,
    pageSize: state.pageSize,
  };
}
