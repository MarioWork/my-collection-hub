import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories, getAllCollections, getAllManagedValues, getAllTags } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import { ManagedValueApiLists } from '@services/managedValueService/managedValueService';
import gameService from '@services/gameService/gameService';
import { readGameListState } from './gameListUtils';

// One page of games for the URL's search, filters and sort, and every option the filters offer.
export async function loader({ context, request }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const state = readGameListState(new URL(request.url).searchParams);

  const [gamesResponse, categories, collections, tags, platforms] = await Promise.all([
    gameService.getGames(state.fields),
    getAllCategories(section),
    getAllCollections(section),
    getAllTags(section),
    getAllManagedValues(ManagedValueApiLists.PLATFORMS, section),
  ]);

  return {
    gamesResponse,
    options: { categories, collections, tags, platforms },
    sort: state.sort,
    page: state.page,
    pageSize: state.pageSize,
  };
}
