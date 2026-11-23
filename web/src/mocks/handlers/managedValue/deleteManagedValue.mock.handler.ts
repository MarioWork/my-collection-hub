import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { conflict, noContent, notFound } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { SECTION_ENTRY_LABELS } from '@utils/sectionUtils';
import { MANAGED_LIST_KEYS, MOCK_MANAGED_LISTS } from './managedValueMockUtils';

// DELETE /makers/:valueId, DELETE /scales/:valueId: a value statues use is refused in words, as the API does.
export default (baseUrl: string) =>
  MANAGED_LIST_KEYS.map((key) => {
    const list = MOCK_MANAGED_LISTS[key];

    return http.delete(`${baseUrl}/${list.path}/:valueId`, async ({ params }) => {
      await delay(MOCK_DELAY);

      const row = list.rows().find((value) => String(value.id) === params.valueId);

      if (!row) return notFound(list.entity, String(params.valueId));

      const isInUse = mockStore.statues.some((statue) => list.usedBy(statue) === row.id);

      if (isInUse) {
        return conflict(
          `${SECTION_ENTRY_LABELS[row.section]} still use this ${list.noun}. Move them to another ${list.noun} first`,
        );
      }

      list.setRows(list.rows().filter((value) => value.id !== row.id));

      return noContent();
    });
  });
