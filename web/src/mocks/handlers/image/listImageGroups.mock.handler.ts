import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { ImageGroupApiModel, ImageListEntryApiModel } from '@app-types/models';
import { ApiUrlParamsUtil, SortingDirectionUtil, type ResponseWithPaginationUtil } from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { pageMockList } from '@mocks/mockListUtils';
import { ImageApiSearchFields, ImageApiSortingFields } from '@services/imageService/imageService';
import { allImageEntries, imageSearchText } from './imageMockUtils';

const LOOSE_GROUP_KEY = 'loose';

type GroupComparator = (first: ImageGroupApiModel, second: ImageGroupApiModel) => number;

const GROUP_COMPARATORS: Record<string, GroupComparator> = {
  [ImageApiSortingFields.SIZE]: (first, second) => first.sizeBytes - second.sizeBytes,
  [ImageApiSortingFields.CREATION_DATE]: (first, second) => first.newestCreatedAt.localeCompare(second.newestCreatedAt),
  [ImageApiSortingFields.NAME]: (first, second) => (first.entry?.name ?? '').localeCompare(second.entry?.name ?? ''),
};

function matchesParams(entry: ImageListEntryApiModel, params: URLSearchParams): boolean {
  const query = params.get(ImageApiSearchFields.QUERY)?.toLowerCase();
  const hasEntry = params.get(ImageApiSearchFields.HAS_ENTRY);
  const section = params.get(ImageApiSearchFields.SECTION);
  const isTextMatch = !query || imageSearchText(entry).toLowerCase().includes(query);
  const isEntryMatch = !hasEntry || String(entry.entry !== null) === hasEntry;
  const isSectionMatch = !section || entry.entry?.section === section;

  return isTextMatch && isEntryMatch && isSectionMatch;
}

function toGroup(key: string, images: ImageListEntryApiModel[]): ImageGroupApiModel {
  return {
    key,
    entry: images[0]?.entry ?? null,
    imageCount: images.length,
    sizeBytes: images.reduce((total, image) => total + image.sizeBytes, 0),
    newestCreatedAt: images.reduce((latest, image) => (image.createdAt > latest ? image.createdAt : latest), ''),
    images,
  };
}

// As the API does: filter the images, group them per entry, sort the entries' groups (ties by key), the loose files
// last, then page.
export default (baseUrl: string) => [
  http.get(
    `${baseUrl}/images/groups`,
    async ({ request }): Promise<HttpResponse<ResponseWithPaginationUtil<ImageGroupApiModel>>> => {
      await delay(MOCK_DELAY);

      const params = new URL(request.url).searchParams;
      const byGroup = new Map<string, ImageListEntryApiModel[]>();

      for (const entry of allImageEntries().filter((image) => matchesParams(image, params))) {
        const key = entry.entry ? String(entry.entry.id) : LOOSE_GROUP_KEY;

        byGroup.set(key, [...(byGroup.get(key) ?? []), entry]);
      }

      const groups = [...byGroup.entries()].map(([key, images]) => toGroup(key, images));
      const compare =
        GROUP_COMPARATORS[params.get(ApiUrlParamsUtil.sorting_fields) ?? ''] ??
        GROUP_COMPARATORS[ImageApiSortingFields.SIZE];
      const factor = params.get(ApiUrlParamsUtil.sortingDirection) === SortingDirectionUtil.ASC ? 1 : -1;
      const entryGroups = groups
        .filter((group) => group.entry)
        .sort((first, second) => compare(first, second) * factor || first.key.localeCompare(second.key));
      const ordered = [...entryGroups, ...groups.filter((group) => !group.entry)];

      return HttpResponse.json(pageMockList(params, ordered));
    },
  ),
];
