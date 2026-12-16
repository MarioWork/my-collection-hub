import { SectionUtil } from '@app-types/utility';
import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { addFirstCopies, newEntryCopies, type MockNewEntryBody } from '@mocks/mockCopies';
import { conflict, created, toFunkoModel } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockFunkoRow } from '@mocks/mockStore.type';
import { nextEntryId } from '@mocks/mockEntries';
import { nowIso } from '@mocks/mockStoreUtils';
import type { CreateFunko } from '@services/funkoService/funkoService.type';
import { DUPLICATE_FUNKO_MESSAGE, findDuplicate, missingSeriesRefusal, funkoReferenceRefusal } from './funkoMockUtils';

export default (baseUrl: string) => [
  http.post(`${baseUrl}/funkos`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const { collectionIds, copies, ...body } = (await request.json()) as CreateFunko & MockNewEntryBody;
    const missingSeries = missingSeriesRefusal(body.seriesId);

    if (missingSeries) return missingSeries;

    const row: MockFunkoRow = {
      id: nextEntryId(),
      section: SectionUtil.FUNKO,
      name: body.name,
      number: body.number,
      type: body.type,
      categoryId: body.categoryId,
      seriesId: body.seriesId,
      isChase: body.isChase,
      exclusive: body.exclusive,
      barcode: body.barcode || null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    const refusal = funkoReferenceRefusal(row);

    if (refusal) return refusal;

    const duplicate = findDuplicate(row);

    if (duplicate) return conflict(DUPLICATE_FUNKO_MESSAGE, duplicate.id);

    const firstCopies = newEntryCopies(SectionUtil.FUNKO, collectionIds, copies);

    if ('refusal' in firstCopies) return firstCopies.refusal;

    mockStore.funkos.push(row);
    addFirstCopies(row.id, firstCopies);

    return created(toFunkoModel(row));
  }),
];
