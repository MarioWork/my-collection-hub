import { http } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { conflict, noContent, notFound } from '@mocks/mockResponses';
import { entryRows } from '@mocks/mockEntries';
import { mockStore } from '@mocks/mockStore';
import { SECTION_CATEGORY_NOUNS, SECTION_ENTRY_LABELS } from '@utils/sectionUtils';

export default (baseUrl: string) => [
  http.delete(`${baseUrl}/categories/:categoryId`, async ({ params }) => {
    await delay(MOCK_DELAY);

    const index = mockStore.categories.findIndex((category) => String(category.id) === params.categoryId);

    if (index === -1) return notFound('Category', String(params.categoryId));

    // A category any entry uses is refused, in its section's words, as the API does.
    const category = mockStore.categories[index];
    const isInUse = entryRows().some((entry) => String(entry.categoryId) === params.categoryId);

    if (category && isInUse) {
      const noun = SECTION_CATEGORY_NOUNS[category.section];

      return conflict(
        `${SECTION_ENTRY_LABELS[category.section]} still use this ${noun}. Move them to another ${noun} first`,
      );
    }

    mockStore.categories.splice(index, 1);

    return noContent();
  }),
];
