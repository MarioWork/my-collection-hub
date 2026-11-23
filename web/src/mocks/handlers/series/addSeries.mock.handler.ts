import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { conflict, created, DUPLICATE_CONFLICT_MESSAGE, toSeriesModel } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { nextId, nowIso, sectionOrFunko } from '@mocks/mockStoreUtils';
import type { MockSectionBody } from '@mocks/mockStore.type';
import type { CreateSeries } from '@services/seriesService/seriesService.type';

export default (baseUrl: string) => [
  http.post(`${baseUrl}/series`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const body = (await request.json()) as CreateSeries & MockSectionBody;
    const section = sectionOrFunko(body.section);
    const isTaken = mockStore.series.some((row) => row.section === section && row.name === body.name);

    if (isTaken) return conflict(DUPLICATE_CONFLICT_MESSAGE);

    const row = {
      id: nextId(mockStore.series),
      section,
      name: body.name,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    mockStore.series.push(row);

    return created(toSeriesModel(row));
  }),
];
