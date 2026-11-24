import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import type { CollectionItemApiModel } from '@app-types/models';
import {
  ApiUrlParamsUtil,
  SectionUtil,
  type ItemConditionUtil,
  type ResponseWithPaginationUtil,
} from '@app-types/utility';
import { MOCK_DELAY } from '@mocks/handlers';
import { idList, paginateMockList } from '@mocks/mockListUtils';
import { badRequest, notFound, toItemModel } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import type { MockItemRow } from '@mocks/mockStore.type';
import { ItemApiSearchFields, ItemApiSortingFields } from '@services/collectionItemService/collectionItemService';
import { conditionRefusalMessage } from '@utils/itemConditionUtils';

// What the API answers when a collection outside Funko is sorted by number.
const FUNKO_ONLY_SORT_MESSAGE = 'Only a Funko collection sorts by number';

function listItems(request: Request, rows: MockItemRow[]): ResponseWithPaginationUtil<CollectionItemApiModel> {
  const params = new URL(request.url).searchParams;
  const tagIds = idList(params.get(ItemApiSearchFields.TAG_ID));
  const categoryIds = idList(params.get(ItemApiSearchFields.CATEGORY_ID));
  const entryIds = idList(params.get(ItemApiSearchFields.ENTRY_ID));
  // Exact, like the API's enum: a loose match would let NEW find LIKE_NEW.
  const condition = params.get(ItemApiSearchFields.CONDITION);

  const narrowed = rows
    .filter((row) => !tagIds || tagIds.some((tagId) => row.tagIds.includes(tagId)))
    .filter((row) => !entryIds || entryIds.includes(row.entryId))
    .filter((row) => !condition || row.condition === condition)
    .map(toItemModel)
    .filter((item): item is CollectionItemApiModel => item !== undefined)
    .filter((item) => !categoryIds || (item.entry.category !== null && categoryIds.includes(item.entry.category.id)));

  return paginateMockList(request, narrowed, {
    filters: {
      [ItemApiSearchFields.NAME]: (item) => item.entry.name,
    },
    ranges: [
      {
        from: ItemApiSearchFields.PURCHASED_FROM,
        to: ItemApiSearchFields.PURCHASED_TO,
        read: (item) => item.purchasedAt ?? '',
      },
    ],
    sorts: {
      [ItemApiSortingFields.NAME]: (item) => item.entry.name,
      [ItemApiSortingFields.NUMBER]: (item) =>
        item.details.section === SectionUtil.FUNKO ? Number.parseInt(item.details.number, 10) || 0 : 0,
      [ItemApiSortingFields.CREATION_DATE]: (item) => item.createdAt,
      [ItemApiSortingFields.UPDATE_DATE]: (item) => item.updatedAt,
      [ItemApiSortingFields.PURCHASE_DATE]: (item) => item.purchasedAt ?? '',
      [ItemApiSortingFields.PURCHASE_PRICE]: (item) => item.purchasePriceCents ?? -1,
    },
  });
}

export default (baseUrl: string) => [
  http.get(`${baseUrl}/collections/:collectionId/items`, async ({ params, request }) => {
    await delay(MOCK_DELAY);

    const collection = mockStore.collections.find((candidate) => String(candidate.id) === params.collectionId);

    if (!collection) return notFound('Collection', String(params.collectionId));

    const sortField = new URL(request.url).searchParams.get(ApiUrlParamsUtil.sorting_fields);
    const isFunkoOnlySort = sortField === ItemApiSortingFields.NUMBER;

    if (isFunkoOnlySort && collection.section !== SectionUtil.FUNKO) return badRequest(FUNKO_ONLY_SORT_MESSAGE);

    const condition = new URL(request.url).searchParams.get(ItemApiSearchFields.CONDITION) as ItemConditionUtil | null;
    const conditionRefusal = conditionRefusalMessage(condition, collection.section);

    if (conditionRefusal) return badRequest(conditionRefusal);

    return HttpResponse.json(
      listItems(
        request,
        mockStore.items.filter((item) => item.collectionId === collection.id),
      ),
    );
  }),
];
