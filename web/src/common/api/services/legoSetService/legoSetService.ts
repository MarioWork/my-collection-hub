import axios from 'axios';
import { axiosActions } from '@api/axiosActions';
import type { LegoSetApiModel, LegoSetDetailApiModel, LegoSetId } from '@app-types/models';
import {
  ApiUrlParamsUtil,
  FORCE_DELETE_VALUE,
  HttpVerbsUtil,
  SortingDirectionUtil,
  type JSONResponseUtil,
  type PaginationUtil,
  type ResponseWithPaginationUtil,
} from '@app-types/utility';
import type { CreateLegoSet, DeleteLegoSetOptions, UpdateLegoSet } from './legoSetService.type';

const BASE_LEGO_URL = '/lego';

export default {
  // `q` searches name, theme, set number, collection and tag; the ids narrow one field each.
  getLegoSets: async ({
    pagination,
    sortingField,
    direction,
    ...searchFields
  }: GetLegoSetsFields): Promise<ResponseWithPaginationUtil<LegoSetApiModel>> => {
    const response = await axios.get<ResponseWithPaginationUtil<LegoSetApiModel>>(BASE_LEGO_URL, {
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

  getLegoSet: async (id: LegoSetId): Promise<LegoSetDetailApiModel> => {
    const response = await axios.get<LegoSetDetailApiModel>(`${BASE_LEGO_URL}/${id}`);

    return response.data;
  },

  // A set number another set has answers 409 in words, with that set's id as `existingId`.
  addLegoSet: async (fields: CreateLegoSet): Promise<JSONResponseUtil<LegoSetApiModel>> =>
    axiosActions<LegoSetApiModel>({ url: BASE_LEGO_URL, method: HttpVerbsUtil.POST, data: fields }),

  updateLegoSet: async (id: LegoSetId, fields: UpdateLegoSet): Promise<JSONResponseUtil<LegoSetApiModel>> =>
    axiosActions<LegoSetApiModel>({ url: `${BASE_LEGO_URL}/${id}`, method: HttpVerbsUtil.PATCH, data: fields }),

  deleteLegoSet: async (id: LegoSetId, { force = false }: DeleteLegoSetOptions = {}): Promise<JSONResponseUtil> =>
    axiosActions({
      url: `${BASE_LEGO_URL}/${id}`,
      method: HttpVerbsUtil.DELETE,
      params: force ? { [ApiUrlParamsUtil.force]: FORCE_DELETE_VALUE } : undefined,
    }),
};

export const LegoSetApiSortingFields = {
  RELEVANCE: 'RELEVANCE',
  NAME: 'NAME',
  CREATION_DATE: 'CREATION_DATE',
  CATEGORY: 'CATEGORY',
  SET_NUMBER: 'SET_NUMBER',
  YEAR: 'YEAR',
} as const;
export type LegoSetApiSortingFields = (typeof LegoSetApiSortingFields)[keyof typeof LegoSetApiSortingFields];

export const LegoSetApiSearchFields = {
  QUERY: 'q',
  CATEGORY_ID: 'categoryId',
  COLLECTION_ID: 'collectionId',
  TAG_ID: 'tagId',
  HAS_TAGS: 'hasTags',
  HAS_IMAGES: 'hasImages',
} as const;
export type LegoSetApiSearchFields = (typeof LegoSetApiSearchFields)[keyof typeof LegoSetApiSearchFields];

type SearchFields = { [key in LegoSetApiSearchFields]?: string };

export type GetLegoSetsFields = {
  pagination: PaginationUtil;
  direction?: SortingDirectionUtil;
  sortingField?: LegoSetApiSortingFields;
} & SearchFields;

export const DEFAULT_LEGO_SET_SORT_FIELD = LegoSetApiSortingFields.NAME;
export const DEFAULT_LEGO_SET_SORT_DIRECTION = SortingDirectionUtil.ASC;
