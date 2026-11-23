import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { conflict, noContent, notFound } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { SECTION_ENTRY_LABELS } from '@utils/sectionUtils';

export default (baseUrl: string) => [
  http.delete(`${baseUrl}/series/:seriesId`, async ({ params }) => {
    await delay(MOCK_DELAY);

    const index = mockStore.series.findIndex((series) => String(series.id) === params.seriesId);
    const series = mockStore.series[index];

    if (!series) return notFound('Series', String(params.seriesId));

    // A series a funko or a book uses is refused in its section's words, as the API does.
    const isInUse = [...mockStore.funkos, ...mockStore.books].some((entry) => entry.seriesId === series.id);

    if (isInUse) {
      return conflict(
        `${SECTION_ENTRY_LABELS[series.section]} still use this series. Move them to another series first`,
      );
    }

    mockStore.series.splice(index, 1);

    return noContent();
  }),
];
