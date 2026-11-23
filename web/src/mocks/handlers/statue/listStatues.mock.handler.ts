import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { StatueApiModel } from '@app-types/models';
import { MOCK_DELAY } from '@mocks/handlers';
import { idList, paginateMockList } from '@mocks/mockListUtils';
import { toStatueModel } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockStatueRow } from '@mocks/mockStore.type';
import { StatueApiSearchFields, StatueApiSortingFields } from '@services/statueService/statueService';

const WORD_SEPARATOR = /\s+/;

type MockNamedRows = { id: number; name: string }[];
type MockItem = (typeof mockStore.items)[number];
// The ids an item points at through one of its columns (its collection, its tags).
type ItemIdsReader = (item: MockItem) => number[];

function nameOf(rows: MockNamedRows, id: number | null): string {
  return rows.find((row) => row.id === id)?.name ?? '';
}

function itemsOf(statueId: number) {
  return mockStore.items.filter((item) => item.entryId === statueId);
}

// Everything one search word may hit, like the API: name, category, maker, scale, collection, tag.
function searchableText(statue: MockStatueRow): string {
  const items = itemsOf(statue.id);
  const collectionNames = items.map((item) => nameOf(mockStore.collections, item.collectionId));
  const tagNames = items.flatMap((item) => item.tagIds.map((tagId) => nameOf(mockStore.tags, tagId)));

  return [
    statue.name,
    nameOf(mockStore.categories, statue.categoryId),
    nameOf(mockStore.makers, statue.makerId),
    nameOf(mockStore.scales, statue.scaleId),
    ...collectionNames,
    ...tagNames,
  ]
    .join(' ')
    .toLowerCase();
}

function matchesWords(statue: MockStatueRow, query: string): boolean {
  const words = query.toLowerCase().split(WORD_SEPARATOR).filter(Boolean);
  const text = searchableText(statue);

  return words.every((word) => text.includes(word));
}

function isInAny(statue: MockStatueRow, read: ItemIdsReader, ids: number[]) {
  return itemsOf(statue.id).some((item) => read(item).some((id) => ids.includes(id)));
}

// The filters the API applies before paging: q, then each id list.
function filterStatues(params: URLSearchParams): MockStatueRow[] {
  const query = params.get(StatueApiSearchFields.QUERY) ?? '';
  const categoryIds = idList(params.get(StatueApiSearchFields.CATEGORY_ID));
  const makerIds = idList(params.get(StatueApiSearchFields.MAKER_ID));
  const scaleIds = idList(params.get(StatueApiSearchFields.SCALE_ID));
  const collectionIds = idList(params.get(StatueApiSearchFields.COLLECTION_ID));
  const tagIds = idList(params.get(StatueApiSearchFields.TAG_ID));

  return mockStore.statues
    .filter((statue) => matchesWords(statue, query))
    .filter((statue) => !categoryIds || (statue.categoryId !== null && categoryIds.includes(statue.categoryId)))
    .filter((statue) => !makerIds || (statue.makerId !== null && makerIds.includes(statue.makerId)))
    .filter((statue) => !scaleIds || (statue.scaleId !== null && scaleIds.includes(statue.scaleId)))
    .filter((statue) => !collectionIds || isInAny(statue, (item) => [item.collectionId], collectionIds))
    .filter((statue) => !tagIds || isInAny(statue, (item) => item.tagIds, tagIds));
}

export default (baseUrl: string) => [
  http.get(`${baseUrl}/statues`, async ({ request }) => {
    await delay(MOCK_DELAY);

    const statues: StatueApiModel[] = filterStatues(new URL(request.url).searchParams).map(toStatueModel);

    return HttpResponse.json(
      paginateMockList(request, statues, {
        sorts: {
          [StatueApiSortingFields.NAME]: (statue) => statue.name,
          [StatueApiSortingFields.CREATION_DATE]: (statue) => statue.createdAt,
        },
      }),
    );
  }),
];
