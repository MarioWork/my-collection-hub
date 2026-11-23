import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { StatueApiModel } from '@app-types/models';
import { MOCK_DELAY } from '@mocks/handlers';
import { filterEntries, nameOf, type MockEntryFilterFields } from '@mocks/mockEntryFilters';
import { idList, paginateMockList } from '@mocks/mockListUtils';
import { toStatueModel } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockStatueRow } from '@mocks/mockStore.type';
import { StatueApiSearchFields, StatueApiSortingFields } from '@services/statueService/statueService';

const SHARED_FILTER_FIELDS: MockEntryFilterFields = {
  query: StatueApiSearchFields.QUERY,
  categoryId: StatueApiSearchFields.CATEGORY_ID,
  collectionId: StatueApiSearchFields.COLLECTION_ID,
  tagId: StatueApiSearchFields.TAG_ID,
};

// What a search word may hit in a statue, besides the shared fields: its maker and scale.
function statueNames(statue: MockStatueRow): string[] {
  return [nameOf(mockStore.makers, statue.makerId), nameOf(mockStore.scales, statue.scaleId)];
}

// The filters the API applies before paging: the shared ones, then the maker and scale id lists.
function filterStatues(params: URLSearchParams): MockStatueRow[] {
  const makerIds = idList(params.get(StatueApiSearchFields.MAKER_ID));
  const scaleIds = idList(params.get(StatueApiSearchFields.SCALE_ID));

  return filterEntries(mockStore.statues, params, SHARED_FILTER_FIELDS, statueNames)
    .filter((statue) => !makerIds || (statue.makerId !== null && makerIds.includes(statue.makerId)))
    .filter((statue) => !scaleIds || (statue.scaleId !== null && scaleIds.includes(statue.scaleId)));
}

export default (baseUrl: string) => [
  http.get(`${baseUrl}/statues`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const statues: StatueApiModel[] = filterStatues(new URL(request.url).searchParams).map(toStatueModel);

    return HttpResponse.json(
      paginateMockList(request, statues, {
        sorts: {
          [StatueApiSortingFields.NAME]: (statue) => statue.name,
          [StatueApiSortingFields.CREATION_DATE]: (statue) => statue.createdAt,
        },
      }),
    );
  }),
];
