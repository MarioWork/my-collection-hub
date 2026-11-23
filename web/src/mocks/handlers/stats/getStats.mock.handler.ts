import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { StatsApiModel } from '@app-types/models';
import { MOCK_DELAY } from '@mocks/handlers';
import { toCollectionModel } from '@mocks/mockResponses';
import { SectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { inSection, requestedSection } from '@mocks/mockStoreUtils';

// Like the API: the `?section=` collections (Funko when absent), and the entries in them (with their categories and
// images), not the whole catalogue. The mock store's entries are all funkos, so another section has none yet.
export default (baseUrl: string) => [
  http.get(`${baseUrl}/stats`, async ({ request }): Promise<HttpResponse<StatsApiModel>> => {
    await delay(MOCK_DELAY);

    const section = requestedSection(request);
    const sectionFunkos = section === SectionUtil.FUNKO ? mockStore.funkos : [];
    const collectedFunkoIds = new Set(mockStore.items.map((item) => item.funkoId));
    const ownFunkos = sectionFunkos.filter((funko) => collectedFunkoIds.has(funko.id));
    const ownFunkoIds = new Set(ownFunkos.map((funko) => funko.id));
    const ownImages = mockStore.images.filter((image) => ownFunkoIds.has(image.funkoId));
    const ownCategories = inSection(mockStore.categories, section).filter((category) =>
      ownFunkos.some((funko) => funko.categoryId === category.id),
    );

    return HttpResponse.json({
      funkoCount: ownFunkos.length,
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
          funkoCount: ownFunkos.filter((funko) => funko.categoryId === category.id).length,
        })),
    });
  }),
];
