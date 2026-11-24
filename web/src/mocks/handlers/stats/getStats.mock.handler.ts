import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { StatsApiModel } from '@app-types/models';
import { MOCK_DELAY } from '@mocks/handlers';
import { readQuerySection } from '@mocks/mockSections';
import { toCollectionModel } from '@mocks/mockResponses';
import { entryRows } from '@mocks/mockEntries';
import { mockStore } from '@mocks/mockStore';
import { inSection } from '@mocks/mockStoreUtils';

// Like the API: the `?section=` collections (required, 400 without), and the entries in them (with their categories and
// images), not every entry.
export default (baseUrl: string) => [
  http.get(`${baseUrl}/stats`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const section = readQuerySection(request);

    if (section instanceof Response) return section;

    const sectionEntries = inSection(entryRows(), section);
    const collectedEntryIds = new Set(mockStore.items.map((item) => item.entryId));
    const ownEntries = sectionEntries.filter((entry) => collectedEntryIds.has(entry.id));
    const ownEntryIds = new Set(ownEntries.map((entry) => entry.id));
    const ownImages = mockStore.images.filter((image) => ownEntryIds.has(image.entryId));
    const ownCategories = inSection(mockStore.categories, section).filter((category) =>
      ownEntries.some((entry) => entry.categoryId === category.id),
    );

    return HttpResponse.json<StatsApiModel>({
      entryCount: ownEntries.length,
      categoryCount: ownCategories.length,
      tagCount: inSection(mockStore.tags, section).length,
      imageCount: ownImages.length,
      imageBytes: ownImages.reduce((sum, image) => sum + image.sizeBytes, 0),
      collections: inSection(mockStore.collections, section)
        .sort((first, second) => first.name.localeCompare(second.name))
        .map((row) => {
          const { id, name, isDefault, itemCount, totalQuantity, totalSpentCents } = toCollectionModel(row);

          return { id, name, isDefault, itemCount, totalQuantity, totalSpentCents };
        }),
      byCategory: [...ownCategories]
        .sort((first, second) => first.name.localeCompare(second.name))
        .map((category) => ({
          id: category.id,
          name: category.name,
          entryCount: ownEntries.filter((entry) => entry.categoryId === category.id).length,
        })),
    });
  }),
];
