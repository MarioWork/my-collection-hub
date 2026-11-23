import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { createMockImageUrls, MOCK_IMAGE_SIZE_BYTES } from '@mocks/mockImageUtils';
import { badRequest, created, notFound, toEntryImageModel } from '@mocks/mockResponses';
import { findEntryRow } from '@mocks/mockEntries';
import { mockStore } from '@mocks/mockStore';
import type { MockImageRow } from '@mocks/mockStore.type';
import { nextId, nowIso } from '@mocks/mockStoreUtils';
import { IMAGE_FILE_FIELD } from '@services/entryImageService/entryImageService';

const FILE_EXTENSION = /\.[^.]+$/;

function storeImage(entryId: number, label: string): MockImageRow {
  const siblings = mockStore.images.filter((image) => image.entryId === entryId);
  const id = nextId(mockStore.images);
  const row: MockImageRow = {
    id,
    entryId,
    position: siblings.length,
    sizeBytes: MOCK_IMAGE_SIZE_BYTES,
    createdAt: nowIso(),
    ...createMockImageUrls(label, id),
  };

  mockStore.images.push(row);

  return row;
}

export default (baseUrl: string) => [
  http.post(`${baseUrl}/entries/:entryId/images`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const entry = findEntryRow(String(params.entryId));

    if (!entry) return notFound('Entry', String(params.entryId));

    const form = await request.formData();
    const files = form.getAll(IMAGE_FILE_FIELD).filter((value): value is File => value instanceof File);

    if (files.length === 0) return badRequest('Send at least one file in the "file" field');

    const stored = files.map((file) => storeImage(entry.id, file.name.replace(FILE_EXTENSION, '') || entry.name));

    return created(stored.map(toEntryImageModel));
  }),
];
