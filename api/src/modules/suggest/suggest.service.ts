// The search bar's dropdown. Composes the other modules' services; it owns no table.
import { DEFAULT_PAGE } from '../../lib/pagination.ts';
import { getCategories } from '../categories/categories.service.ts';
import { getCollections } from '../collections/basics/basics.service.ts';
import { type FunkoResponse, type FunkoSummary } from '../funkos/funkos.type.ts';
import { FUNKO_SECTION } from '../../lib/sections.ts';
import { getFunkos } from '../funkos/basics/basics.service.ts';
import { getSeriesList } from '../series/series.service.ts';
import { getTags } from '../tags/tags.service.ts';
import { SUGGEST_FUNKO_LIMIT, SUGGEST_OTHER_LIMIT, type SuggestQuery, type SuggestResponse } from './suggest.schema.ts';

// The search bar still searches Funko only.
const NAME_SORT = {
  section: FUNKO_SECTION,
  page: DEFAULT_PAGE,
  size: SUGGEST_OTHER_LIMIT,
  direction: 'ASC',
  sorting_fields: 'NAME',
} as const;

function toSummary(funko: FunkoResponse): FunkoSummary {
  return {
    id: funko.id,
    name: funko.name,
    number: funko.number,
    type: funko.type,
    isChase: funko.isChase,
    exclusive: funko.exclusive,
    category: funko.category,
    series: funko.series,
    primaryImage: funko.primaryImage,
  };
}

export async function getSuggestions({ q }: SuggestQuery): Promise<SuggestResponse> {
  const [funkoPage, categoryPage, seriesPage, collectionPage, tagPage] = await Promise.all([
    getFunkos({ q, page: DEFAULT_PAGE, size: SUGGEST_FUNKO_LIMIT, direction: 'ASC' }),
    getCategories({ ...NAME_SORT, name: q }),
    getSeriesList({ ...NAME_SORT, name: q }),
    getCollections({ ...NAME_SORT, name: q }),
    getTags({ ...NAME_SORT, name: q }),
  ]);

  return {
    funkos: funkoPage.data.map(toSummary),
    categories: categoryPage.data.map(({ id, name }) => ({ id, name })),
    series: seriesPage.data.map(({ id, name }) => ({ id, name })),
    collections: collectionPage.data.map(({ id, name }) => ({ id, name })),
    tags: tagPage.data.map(({ id, name }) => ({ id, name })),
  };
}
