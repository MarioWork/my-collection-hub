import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { StatsApiModel } from '@app-types/models';
import { MOCK_DELAY } from '@mocks/handlers';
import { toCollectionModel } from '@mocks/mockResponses';
import { entryRows } from '@mocks/mockEntries';
import { mockStore } from '@mocks/mockStore';
import { inSection, requestedSection } from '@mocks/mockStoreUtils';

// Like the API: the `?section=` collections (Funko when absent), and the entries in them (with their categories and
// images), not the whole catalogue.
export default (baseUrl: string) => [
  http.get(`${baseUrl}/stats`, async ({ request }): Promise<HttpResponse<StatsApiModel>> => {
    await delay(MOCK_DELAY);

    const section = requestedSection(request);
    const sectionFunkos = inSection(entryRows(), section);
    const collectedFunkoIds = new Set(mockStore.items.map((item) => item.entryId));
    const ownFunkos = sectionFunkos.filter((funko) => collectedFunkoIds.has(funko.id));
    const ownFunkoIds = new Set(ownFunkos.map((funko) => funko.id));
    const ownImages = mockStore.images.filter((image) => ownFunkoIds.has(image.entryId));
    const ownCategories = inSection(mockStore.categories, section).filter((category) =>
      ownFunkos.some((funko) => funko.categoryId === category.id),
    );

    return HttpResponse.json({
      entryCount: ownFunkos.length,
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
          entryCount: ownFunkos.filter((funko) => funko.categoryId === category.id).length,
        })),
    });
  }),
];
