import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { SectionUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { addFirstCopies, newEntryCopies, type MockNewEntryBody } from '@mocks/mockCopies';
import { validEntryName } from '@mocks/mockEntryBodies';
import { nextEntryId } from '@mocks/mockEntries';
import { badRequest, created, toMediaTitleModel, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockMediaTitleRow } from '@mocks/mockStore.type';
import { nowIso } from '@mocks/mockStoreUtils';
import type { CreateMediaTitle } from '@services/mediaService/mediaService.type';
import { mediaTitleRefusal } from './mediaMockUtils';

// Only the name is required; a category or platform must be a Media one (400 otherwise), like the API.
export default (baseUrl: string) => [
  http.post(`${baseUrl}/media`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const { collectionIds, copies, ...body } = (await request.json()) as Partial<CreateMediaTitle> & MockNewEntryBody;
    const name = validEntryName(body.name);

    if (name === undefined) return badRequest(VALIDATION_MESSAGE);

    const refusal = mediaTitleRefusal(body);

    if (refusal) return refusal;

    const row: MockMediaTitleRow = {
      id: nextEntryId(),
      section: SectionUtil.MEDIA,
      name,
      categoryId: body.categoryId ?? null,
      type: body.type ?? null,
      format: body.format ?? null,
      platformId: body.platformId ?? null,
      year: body.year ?? null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    const firstCopies = newEntryCopies(SectionUtil.MEDIA, collectionIds, copies);

    if ('refusal' in firstCopies) return firstCopies.refusal;

    mockStore.mediaTitles.push(row);
    addFirstCopies(row.id, firstCopies);

    return created(toMediaTitleModel(row));
  }),
];
