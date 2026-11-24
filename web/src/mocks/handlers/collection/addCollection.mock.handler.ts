import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { readSection } from '@mocks/mockSections';
import { conflict, created, DUPLICATE_CONFLICT_MESSAGE, toCollectionModel } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { inSection, nextId, nowIso } from '@mocks/mockStoreUtils';
import type { CreateCollection } from '@services/collectionService/collectionService.type';

export default (baseUrl: string) => [
  http.post(`${baseUrl}/collections`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const body = (await request.json()) as CreateCollection;
    const section = readSection(body.section);

    if (section instanceof Response) return section;

    const sectionCollections = inSection(mockStore.collections, section);

    if (sectionCollections.some((collection) => collection.name === body.name)) {
      return conflict(DUPLICATE_CONFLICT_MESSAGE);
    }

    // One default per section: only this section's flag moves.
    if (body.isDefault) for (const collection of sectionCollections) collection.isDefault = false;

    const row = {
      id: nextId(mockStore.collections),
      section,
      name: body.name,
      notes: body.notes ?? null,
      isDefault: body.isDefault ?? false,
      isBuiltIn: false,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    mockStore.collections.push(row);

    return created(toCollectionModel(row));
  }),
];
