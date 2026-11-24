import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { SeriesApiModel } from '@app-types/models';
import type { ResponseWithPaginationUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { readQuerySection } from '@mocks/mockSections';
import { paginateMockList } from '@mocks/mockListUtils';
import { toSeriesModel } from '@mocks/mockResponses';
import { SeriesApiSearchFields, SeriesApiSortingFields } from '@services/seriesService/seriesService';
import { mockStore } from '@mocks/mockStore';
import { inSection } from '@mocks/mockStoreUtils';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/series`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const section = readQuerySection(request);

    if (section instanceof Response) return section;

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
