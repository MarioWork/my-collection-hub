import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { readQuerySection } from '@mocks/mockSections';
import { paginateMockList } from '@mocks/mockListUtils';
import { toManagedListValueModel } from '@mocks/mockResponses';
import { inSection } from '@mocks/mockStoreUtils';
import {
  ManagedValueApiSearchFields,
  ManagedValueApiSortingFields,
} from '@services/managedValueService/managedValueService';
import { MANAGED_LIST_KEYS, MOCK_MANAGED_LISTS } from './managedValueMockUtils';

// GET /makers (and /scales, /platforms, /authors): one section's values with how many entries use each. The section
// is required, as the API's query schema has it.
export default (baseUrl: string) =>
  MANAGED_LIST_KEYS.map((key) => {
    const list = MOCK_MANAGED_LISTS[key];

    return http.get(`${baseUrl}/${list.path}`, async ({ request }) => {
      await delay(MOCK_DELAY);

      const section = readQuerySection(request);

      if (section instanceof Response) return section;

      const values = inSection(list.rows(), section).map((row) => toManagedListValueModel(row, list.usedIds()));

      return HttpResponse.json(
        paginateMockList(request, values, {
          filters: { [ManagedValueApiSearchFields.NAME]: (value) => value.name },
          sorts: {
            [ManagedValueApiSortingFields.NAME]: (value) => value.name,
            [ManagedValueApiSortingFields.CREATION_DATE]: (value) => value.createdAt,
          },
        }),
      );
    });
  });
