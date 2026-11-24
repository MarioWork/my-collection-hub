import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { CollectionApiModel } from '@app-types/models';
import type { ResponseWithPaginationUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { paginateMockList } from '@mocks/mockListUtils';
import { badRequest, toCollectionModel, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { inSection, namedSection } from '@mocks/mockStoreUtils';
import { CollectionApiSearchFields, CollectionApiSortingFields } from '@services/collectionService/collectionService';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/collections`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const section = namedSection(request);

    // The section is required, as the API's query schema has it.
    if (!section) return badRequest(VALIDATION_MESSAGE);

    return HttpResponse.json<ResponseWithPaginationUtil<CollectionApiModel>>(
      paginateMockList(request, inSection(mockStore.collections, section).map(toCollectionModel), {
        filters: { [CollectionApiSearchFields.NAME]: (collection) => collection.name },
        sorts: {
          [CollectionApiSortingFields.NAME]: (collection) => collection.name,
          [CollectionApiSortingFields.CREATION_DATE]: (collection) => collection.createdAt,
        },
      }),
    );
  }),
];
