import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { ImageListEntryApiModel } from '@app-types/models';
import type { ResponseWithPaginationUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { paginateMockList } from '@mocks/mockListUtils';
import { ImageApiSearchFields, ImageApiSortingFields } from '@services/imageService/imageService';
import { allImageEntries, imageDisplayName } from './imageMockUtils';

export default (baseUrl: string) => [
  http.get(
    `${baseUrl}/images`,
    async ({ request }): Promise<HttpResponse<ResponseWithPaginationUtil<ImageListEntryApiModel>>> => {
      await delay(MOCK_DELAY);

      // In key order first, so the rows a sort ties keep it, as the API breaks every tie by key.
      const entries = allImageEntries().sort((first, second) => first.key.localeCompare(second.key));

      return HttpResponse.json(
        paginateMockList(request, entries, {
          filters: {
            [ImageApiSearchFields.QUERY]: (entry) => `${entry.entry?.name ?? ''} ${entry.fileName}`,
            [ImageApiSearchFields.HAS_ENTRY]: (entry) => entry.entry !== null,
          },
          sorts: {
            [ImageApiSortingFields.CREATION_DATE]: (entry) => entry.createdAt,
            [ImageApiSortingFields.SIZE]: (entry) => entry.sizeBytes,
            [ImageApiSortingFields.NAME]: (entry) => imageDisplayName(entry).toLowerCase(),
          },
        }),
      );
    },
  ),
];
