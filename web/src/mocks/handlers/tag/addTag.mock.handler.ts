import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import {
  badRequest,
  conflict,
  created,
  DUPLICATE_CONFLICT_MESSAGE,
  VALIDATION_MESSAGE,
  toTagModel,
} from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { nextId, nowIso, isSection } from '@mocks/mockStoreUtils';
import type { MockSectionBody } from '@mocks/mockStore.type';
import type { CreateTag } from '@services/tagService/tagService.type';

export default (baseUrl: string) => [
  http.post(`${baseUrl}/tags`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const body = (await request.json()) as CreateTag & MockSectionBody;
    const section = body.section;

    // The section is required, as the API's create schema has it.
    if (!isSection(section)) return badRequest(VALIDATION_MESSAGE);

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
