import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { addFirstCopies, newEntryCopies, type MockNewEntryBody } from '@mocks/mockCopies';
import { validEntryName } from '@mocks/mockEntryBodies';
import { nextEntryId } from '@mocks/mockEntries';
import { badRequest, created, toGameModel, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockGameRow } from '@mocks/mockStore.type';
import { nowIso } from '@mocks/mockStoreUtils';
import type { CreateGame } from '@services/gameService/gameService.type';
import { gameRefusal } from './gameMockUtils';

// Only the name is required; a category or platform must be a Games one (400 otherwise), like the API.
export default (baseUrl: string) => [
  http.post(`${baseUrl}/games`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const { collectionIds, copies, ...body } = (await request.json()) as Partial<CreateGame> & MockNewEntryBody;
    const name = validEntryName(body.name);

    if (name === undefined) return badRequest(VALIDATION_MESSAGE);

    const refusal = gameRefusal(body);

    if (refusal) return refusal;

    const row: MockGameRow = {
      id: nextEntryId(),
      section: SectionUtil.GAMES,
      name,
      categoryId: body.categoryId ?? null,
      format: body.format ?? null,
      platformId: body.platformId ?? null,
      year: body.year ?? null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    const firstCopies = newEntryCopies(SectionUtil.GAMES, collectionIds, copies);

    if ('refusal' in firstCopies) return firstCopies.refusal;

    mockStore.games.push(row);
    addFirstCopies(row.id, firstCopies);

    return created(toGameModel(row));
  }),
];
