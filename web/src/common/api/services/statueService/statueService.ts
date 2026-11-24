import axios from 'axios';
import { axiosActions } from '@api/axiosActions';
import type { StatueApiModel, StatueDetailApiModel, StatueId } from '@app-types/models';
import {
  ApiUrlParamsUtil,
  FORCE_DELETE_VALUE,
  HttpVerbsUtil,
  SortingDirectionUtil,
  type JSONResponseUtil,
  type PaginationUtil,
  type ResponseWithPaginationUtil,
} from '@app-types/utility';
import type { CreateStatue, DeleteStatueOptions, UpdateStatue } from './statueService.type';

const BASE_STATUES_URL = '/statues';

export default {
  // `q` searches name, category, maker, scale, collection and tag; the ids narrow one field each.
  getStatues: async ({
    pagination,
    sortingField,
    direction,
    ...searchFields
  }: GetStatuesFields): Promise<ResponseWithPaginationUtil<StatueApiModel>> => {
    const response = await axios.get<ResponseWithPaginationUtil<StatueApiModel>>(BASE_STATUES_URL, {
      params: {
        [ApiUrlParamsUtil.page]: pagination.page,
        [ApiUrlParamsUtil.pageSize]: pagination.size,
        [ApiUrlParamsUtil.sorting_fields]: sortingField,
        [ApiUrlParamsUtil.sortingDirection]: direction,
        ...searchFields,
      },
    });

    return response.data;
  },

  getStatue: async (id: StatueId): Promise<StatueDetailApiModel> => {
    const response = await axios.get<StatueDetailApiModel>(`${BASE_STATUES_URL}/${id}`);

    return response.data;
  },

  addStatue: async (fields: CreateStatue): Promise<JSONResponseUtil<StatueApiModel>> =>
    axiosActions<StatueApiModel>({ url: BASE_STATUES_URL, method: HttpVerbsUtil.POST, data: fields }),

  updateStatue: async (id: StatueId, fields: UpdateStatue): Promise<JSONResponseUtil<StatueApiModel>> =>
    axiosActions<StatueApiModel>({ url: `${BASE_STATUES_URL}/${id}`, method: HttpVerbsUtil.PATCH, data: fields }),

  deleteStatue: async (id: StatueId, { force = false }: DeleteStatueOptions = {}): Promise<JSONResponseUtil> =>
    axiosActions({
      url: `${BASE_STATUES_URL}/${id}`,
      method: HttpVerbsUtil.DELETE,
      params: force ? { [ApiUrlParamsUtil.force]: FORCE_DELETE_VALUE } : undefined,
    }),
};

export const StatueApiSortingFields = {
  RELEVANCE: 'RELEVANCE',
  NAME: 'NAME',
  CREATION_DATE: 'CREATION_DATE',
  CATEGORY: 'CATEGORY',
} as const;
export type StatueApiSortingFields = (typeof StatueApiSortingFields)[keyof typeof StatueApiSortingFields];

export const StatueApiSearchFields = {
  QUERY: 'q',
  CATEGORY_ID: 'categoryId',
  COLLECTION_ID: 'collectionId',
  TAG_ID: 'tagId',
  HAS_TAGS: 'hasTags',
  HAS_IMAGES: 'hasImages',
  MAKER_ID: 'makerId',
  SCALE_ID: 'scaleId',
} as const;
export type StatueApiSearchFields = (typeof StatueApiSearchFields)[keyof typeof StatueApiSearchFields];

type SearchFields = { [key in StatueApiSearchFields]?: string };

export type GetStatuesFields = {
  pagination: PaginationUtil;
  direction?: SortingDirectionUtil;
  sortingField?: StatueApiSortingFields;
} & SearchFields;

export const DEFAULT_STATUE_SORT_FIELD = StatueApiSortingFields.NAME;
export const DEFAULT_STATUE_SORT_DIRECTION = SortingDirectionUtil.ASC;
