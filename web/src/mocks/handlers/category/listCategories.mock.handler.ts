import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { CategoryApiModel } from '@app-types/models';
import type { ResponseWithPaginationUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { paginateMockList } from '@mocks/mockListUtils';
import { badRequest, toCategoryModel, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { CategoryApiSearchFields, CategoryApiSortingFields } from '@services/categoryService/categoryService';
import { mockStore } from '@mocks/mockStore';
import { inSection, namedSection } from '@mocks/mockStoreUtils';

export default (baseUrl: string) => [
  http.get(`${baseUrl}/categories`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const section = namedSection(request);

    // The section is required, as the API's query schema has it.
    if (!section) return badRequest(VALIDATION_MESSAGE);

    return HttpResponse.json<ResponseWithPaginationUtil<CategoryApiModel>>(
      paginateMockList(request, inSection(mockStore.categories, section).map(toCategoryModel), {
        filters: { [CategoryApiSearchFields.NAME]: (category) => category.name },
        sorts: {
          [CategoryApiSortingFields.NAME]: (category) => category.name,
          [CategoryApiSortingFields.CREATION_DATE]: (category) => category.createdAt,
        },
      }),
    );
  }),
];
