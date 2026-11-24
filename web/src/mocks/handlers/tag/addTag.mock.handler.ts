import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { readSection } from '@mocks/mockSections';
import { conflict, created, DUPLICATE_CONFLICT_MESSAGE, toTagModel } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { nextId, nowIso } from '@mocks/mockStoreUtils';
import type { CreateTag } from '@services/tagService/tagService.type';

export default (baseUrl: string) => [
  http.post(`${baseUrl}/tags`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const body = (await request.json()) as CreateTag;
    const section = readSection(body.section);

    if (section instanceof Response) return section;

    const isTaken = mockStore.tags.some((tag) => tag.section === section && tag.name === body.name);

    if (isTaken) return conflict(DUPLICATE_CONFLICT_MESSAGE);

    const row = {
      id: nextId(mockStore.tags),
      section,
      name: body.name,
      notes: body.notes ?? null,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    mockStore.tags.push(row);

    return created(toTagModel(row));
  }),
];
