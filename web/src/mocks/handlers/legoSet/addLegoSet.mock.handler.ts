import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { addFirstCopies, newEntryCopies, type MockNewEntryBody } from '@mocks/mockCopies';
import { validEntryName } from '@mocks/mockEntryBodies';
import { nextEntryId } from '@mocks/mockEntries';
import { badRequest, created, toLegoSetModel, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockLegoSetRow } from '@mocks/mockStore.type';
import { nowIso } from '@mocks/mockStoreUtils';
import type { CreateLegoSet } from '@services/legoSetService/legoSetService.type';
import { legoSetRefusal, setNumberRefusal, withTrimmedSetNumber } from './legoSetMockUtils';

// Only the name is required; the set number, pieces and year as the schema takes them and the theme a Lego category
// (400), the set number free (409), like the API.
export default (baseUrl: string) => [
  http.post(`${baseUrl}/lego`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const { collectionIds, copies, ...sent } = (await request.json()) as Partial<CreateLegoSet> & MockNewEntryBody;
    const name = validEntryName(sent.name);

    if (name === undefined) return badRequest(VALIDATION_MESSAGE);

    const invalid = legoSetRefusal(sent);

    if (invalid) return invalid;

    const body = withTrimmedSetNumber(sent);
    const taken = setNumberRefusal(body.setNumber);

    if (taken) return taken;

    const row: MockLegoSetRow = {
      id: nextEntryId(),
      section: SectionUtil.LEGO,
      name,
      categoryId: body.categoryId ?? null,
      setNumber: body.setNumber ?? null,
      pieceCount: body.pieceCount ?? null,
      year: body.year ?? null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    const firstCopies = newEntryCopies(SectionUtil.LEGO, collectionIds, copies);

    if ('refusal' in firstCopies) return firstCopies.refusal;

    mockStore.legoSets.push(row);
    addFirstCopies(row.id, firstCopies);

    return created(toLegoSetModel(row));
  }),
];
