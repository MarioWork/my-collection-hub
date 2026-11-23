import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { validEntryName } from '@mocks/mockEntryBodies';
import { nextEntryId } from '@mocks/mockEntries';
import { badRequest, created, toStatueModel, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockStatueRow } from '@mocks/mockStore.type';
import { nowIso } from '@mocks/mockStoreUtils';
import type { CreateStatue } from '@services/statueService/statueService.type';
import { statueReferenceRefusal } from './statueMockUtils';

// Only the name is required; a category, maker or scale must be a Statues one (400 otherwise), like the API.
export default (baseUrl: string) => [
  http.post(`${baseUrl}/statues`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const body = (await request.json()) as Partial<CreateStatue>;
    const name = validEntryName(body.name);

    if (name === undefined) return badRequest(VALIDATION_MESSAGE);

    const refusal = statueReferenceRefusal(body);

    if (refusal) return refusal;

    const row: MockStatueRow = {
      id: nextEntryId(),
      section: SectionUtil.STATUES,
      name,
      categoryId: body.categoryId ?? null,
      makerId: body.makerId ?? null,
      scaleId: body.scaleId ?? null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    mockStore.statues.push(row);

    return created(toStatueModel(row));
  }),
];
