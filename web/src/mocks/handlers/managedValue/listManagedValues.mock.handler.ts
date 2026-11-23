import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { paginateMockList } from '@mocks/mockListUtils';
import { toManagedListValueModel } from '@mocks/mockResponses';
import { inSection, requestedSection } from '@mocks/mockStoreUtils';
import {
  ManagedValueApiSearchFields,
  ManagedValueApiSortingFields,
} from '@services/managedValueService/managedValueService';
import { MANAGED_LIST_KEYS, MOCK_MANAGED_LISTS } from './managedValueMockUtils';

// GET /makers (and /scales, /platforms): one section's values with how many entries use each.
export default (baseUrl: string) =>
  MANAGED_LIST_KEYS.map((key) => {
    const list = MOCK_MANAGED_LISTS[key];

    return http.get(`${baseUrl}/${list.path}`, async ({ request }) => {
      await delay(MOCK_DELAY);

      const values = inSection(list.rows(), requestedSection(request)).map((row) =>
        toManagedListValueModel(row, list.usedIds()),
      );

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
