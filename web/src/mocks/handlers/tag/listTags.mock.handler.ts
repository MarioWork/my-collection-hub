import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { TagApiModel } from '@app-types/models';
import type { ResponseWithPaginationUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { paginateMockList } from '@mocks/mockListUtils';
import { badRequest, toTagModel, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { inSection, namedSection } from '@mocks/mockStoreUtils';
import { TagApiSearchFields, TagApiSortingFields } from '@services/tagService/tagService';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/tags`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const section = namedSection(request);

    // The section is required, as the API's query schema has it.
    if (!section) return badRequest(VALIDATION_MESSAGE);

    return HttpResponse.json<ResponseWithPaginationUtil<TagApiModel>>(
      paginateMockList(request, inSection(mockStore.tags, section).map(toTagModel), {
        filters: { [TagApiSearchFields.NAME]: (tag) => tag.name },
        sorts: {
          [TagApiSortingFields.NAME]: (tag) => tag.name,
          [TagApiSortingFields.CREATION_DATE]: (tag) => tag.createdAt,
        },
      }),
    );
  }),
];
