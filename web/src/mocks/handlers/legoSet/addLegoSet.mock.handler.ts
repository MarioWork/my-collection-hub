import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { nextEntryId } from '@mocks/mockEntries';
import { badRequest, created, toLegoSetModel } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockLegoSetRow } from '@mocks/mockStore.type';
import { nowIso } from '@mocks/mockStoreUtils';
import type { CreateLegoSet } from '@services/legoSetService/legoSetService.type';
import { legoSetRefusal, setNumberRefusal, VALIDATION_MESSAGE } from './legoSetMockUtils';

// Only the name is required; pieces and year in range and the theme a Lego category (400), the set number free
// (409), like the API.
export default (baseUrl: string) => [
  http.post(`${baseUrl}/lego`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const body = (await request.json()) as Partial<CreateLegoSet>;
    const name = body.name?.trim() ?? '';
    const setNumber = body.setNumber?.trim() || null;

    if (name.length === 0) return badRequest(VALIDATION_MESSAGE);

    const refusal = legoSetRefusal(body) ?? setNumberRefusal(setNumber);

    if (refusal) return refusal;

    const row: MockLegoSetRow = {
      id: nextEntryId(),
      section: SectionUtil.LEGO,
      name,
      categoryId: body.categoryId ?? null,
      setNumber,
      pieceCount: body.pieceCount ?? null,
      year: body.year ?? null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    mockStore.legoSets.push(row);

    return created(toLegoSetModel(row));
  }),
];
