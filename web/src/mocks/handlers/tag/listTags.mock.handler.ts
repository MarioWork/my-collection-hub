import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { TagApiModel } from '@app-types/models';
import type { ResponseWithPaginationUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { readQuerySection } from '@mocks/mockSections';
import { paginateMockList } from '@mocks/mockListUtils';
import { toTagModel } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { inSection } from '@mocks/mockStoreUtils';
import { TagApiSearchFields, TagApiSortingFields } from '@services/tagService/tagService';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/tags`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const section = readQuerySection(request);

    if (section instanceof Response) return section;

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
