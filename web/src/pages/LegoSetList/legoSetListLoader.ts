import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories, getAllCollections, getAllTags } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import legoSetService from '@services/legoSetService/legoSetService';
import { readLegoSetListState } from './legoSetListUtils';

// One page of sets for the URL's search, filters and sort, and every option the filters offer.
export async function loader({ context, request }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const state = readLegoSetListState(new URL(request.url).searchParams);

  const [legoSetsResponse, categories, collections, tags] = await Promise.all([
    legoSetService.getLegoSets(state.fields),
    getAllCategories(section),
    getAllCollections(section),
    getAllTags(section),
  ]);

  return {
    legoSetsResponse,
    options: { categories, collections, tags },
    sort: state.sort,
    page: state.page,
    pageSize: state.pageSize,
  };
}
