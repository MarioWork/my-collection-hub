import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { createOnlyFieldsRefusal } from '@mocks/mockCopies';
import { updatedEntryName } from '@mocks/mockEntryBodies';
import { badRequest, entryNotFound, toGameModel, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { nowIso } from '@mocks/mockStoreUtils';
import type { UpdateGame } from '@services/gameService/gameService.type';
import { findGame, gameRefusal } from './gameMockUtils';

// A partial update; null clears an optional field. A name sent is trimmed, and refused blank or too long.
export default (baseUrl: string) => [
  http.patch(`${baseUrl}/games/:gameId`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const row = findGame(params.gameId);

    if (!row) return entryNotFound(SectionUtil.GAMES, String(params.gameId));

    const body = (await request.json()) as UpdateGame;
    const createOnly = createOnlyFieldsRefusal(body);

    if (createOnly) return createOnly;

    const name = updatedEntryName(body.name, row.name);

    if (name === undefined) return badRequest(VALIDATION_MESSAGE);

    const refusal = gameRefusal(body);

    if (refusal) return refusal;

    Object.assign(row, body, { name, updatedAt: nowIso() });

    return HttpResponse.json(toGameModel(row));
  }),
];
