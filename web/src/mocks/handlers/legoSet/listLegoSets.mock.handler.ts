import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { LegoSetApiModel } from '@app-types/models';
import { ApiUrlParamsUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { orderBySharedSort } from '@mocks/mockEntryFilters';
import { orderWithEmptyLast, pageMockList, paginateMockList } from '@mocks/mockListUtils';
import { toLegoSetModel } from '@mocks/mockResponses';
import { LegoSetApiSearchFields, LegoSetApiSortingFields } from '@services/legoSetService/legoSetService';
import { filterLegoSets } from './legoSetSearchUtils';

// A details column the API sorts with the sets missing it last, in both directions.
type DetailSortReader = (legoSet: LegoSetApiModel) => string | number | null;

type DetailSortField = Extract<LegoSetApiSortingFields, 'SET_NUMBER' | 'YEAR'>;

const DETAIL_SORTS: Record<DetailSortField, DetailSortReader> = {
  [LegoSetApiSortingFields.SET_NUMBER]: (legoSet) => legoSet.setNumber,
  [LegoSetApiSortingFields.YEAR]: (legoSet) => legoSet.year,
};

function isDetailSortField(field: string): field is DetailSortField {
  return field in DETAIL_SORTS;
}

export default (baseUrl: string) => [
  http.get(`${baseUrl}/lego`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const params = new URL(request.url).searchParams;
    const legoSets = filterLegoSets(params).map(toLegoSetModel);
    const sortField = params.get(ApiUrlParamsUtil.sorting_fields) ?? '';
    const sharedOrder = orderBySharedSort(legoSets, params, params.get(LegoSetApiSearchFields.QUERY) ?? '');

    if (sharedOrder) return HttpResponse.json(pageMockList(params, sharedOrder));

    if (isDetailSortField(sortField)) {
      return HttpResponse.json(pageMockList(params, orderWithEmptyLast(legoSets, DETAIL_SORTS[sortField], params)));
    }

    return HttpResponse.json(
      paginateMockList(request, legoSets, {
        sorts: {
          [LegoSetApiSortingFields.NAME]: (legoSet) => legoSet.name,
          [LegoSetApiSortingFields.CREATION_DATE]: (legoSet) => legoSet.createdAt,
        },
      }),
    );
  }),
];
