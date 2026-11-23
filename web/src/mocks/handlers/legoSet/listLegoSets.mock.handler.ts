import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { LegoSetApiModel } from '@app-types/models';
import { ApiUrlParamsUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { filterEntries, type MockEntryFilterFields } from '@mocks/mockEntryFilters';
import { orderWithEmptyLast, pageMockList, paginateMockList } from '@mocks/mockListUtils';
import { toLegoSetModel } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockLegoSetRow } from '@mocks/mockStore.type';
import { LegoSetApiSearchFields, LegoSetApiSortingFields } from '@services/legoSetService/legoSetService';

const SHARED_FILTER_FIELDS: MockEntryFilterFields = {
  query: LegoSetApiSearchFields.QUERY,
  categoryId: LegoSetApiSearchFields.CATEGORY_ID,
  collectionId: LegoSetApiSearchFields.COLLECTION_ID,
  tagId: LegoSetApiSearchFields.TAG_ID,
};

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

// What a search word may hit in a set, besides the shared fields: its set number.
function legoSetNames(legoSet: MockLegoSetRow): string[] {
  return legoSet.setNumber ? [legoSet.setNumber] : [];
}

export default (baseUrl: string) => [
  http.get(`${baseUrl}/lego`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const params = new URL(request.url).searchParams;
    const legoSets = filterEntries(mockStore.legoSets, params, SHARED_FILTER_FIELDS, legoSetNames).map(toLegoSetModel);
    const sortField = params.get(ApiUrlParamsUtil.sorting_fields) ?? '';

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
