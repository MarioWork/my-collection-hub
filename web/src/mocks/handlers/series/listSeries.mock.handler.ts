import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { SeriesApiModel } from '@app-types/models';
import type { ResponseWithPaginationUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { paginateMockList } from '@mocks/mockListUtils';
import { badRequest, toSeriesModel, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { SeriesApiSearchFields, SeriesApiSortingFields } from '@services/seriesService/seriesService';
import { mockStore } from '@mocks/mockStore';
import { inSection, namedSection } from '@mocks/mockStoreUtils';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/series`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const section = namedSection(request);

    // The section is required, as the API's query schema has it.
    if (!section) return badRequest(VALIDATION_MESSAGE);

    return HttpResponse.json<ResponseWithPaginationUtil<SeriesApiModel>>(
      paginateMockList(request, inSection(mockStore.series, section).map(toSeriesModel), {
        filters: { [SeriesApiSearchFields.NAME]: (series) => series.name },
        sorts: {
          [SeriesApiSortingFields.NAME]: (series) => series.name,
          [SeriesApiSortingFields.CREATION_DATE]: (series) => series.createdAt,
        },
      }),
    );
  }),
];
