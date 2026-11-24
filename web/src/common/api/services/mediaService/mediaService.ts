import axios from 'axios';
import { axiosActions } from '@api/axiosActions';
import type { MediaTitleApiModel, MediaTitleDetailApiModel, MediaTitleId } from '@app-types/models';
import {
  ApiUrlParamsUtil,
  FORCE_DELETE_VALUE,
  HttpVerbsUtil,
  SortingDirectionUtil,
  type JSONResponseUtil,
  type PaginationUtil,
  type ResponseWithPaginationUtil,
} from '@app-types/utility';
import type { CreateMediaTitle, DeleteMediaTitleOptions, UpdateMediaTitle } from './mediaService.type';

const BASE_MEDIA_URL = '/media';

export default {
  // `q` searches name, category, platform, collection and tag; the others narrow one field each (comma lists).
  getMediaTitles: async ({
    pagination,
    sortingField,
    direction,
    ...searchFields
  }: GetMediaTitlesFields): Promise<ResponseWithPaginationUtil<MediaTitleApiModel>> => {
    const response = await axios.get<ResponseWithPaginationUtil<MediaTitleApiModel>>(BASE_MEDIA_URL, {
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

  getMediaTitle: async (id: MediaTitleId): Promise<MediaTitleDetailApiModel> => {
    const response = await axios.get<MediaTitleDetailApiModel>(`${BASE_MEDIA_URL}/${id}`);

    return response.data;
  },

  addMediaTitle: async (fields: CreateMediaTitle): Promise<JSONResponseUtil<MediaTitleApiModel>> =>
    axiosActions<MediaTitleApiModel>({ url: BASE_MEDIA_URL, method: HttpVerbsUtil.POST, data: fields }),

  updateMediaTitle: async (id: MediaTitleId, fields: UpdateMediaTitle): Promise<JSONResponseUtil<MediaTitleApiModel>> =>
    axiosActions<MediaTitleApiModel>({ url: `${BASE_MEDIA_URL}/${id}`, method: HttpVerbsUtil.PATCH, data: fields }),

  deleteMediaTitle: async (
    id: MediaTitleId,
    { force = false }: DeleteMediaTitleOptions = {},
  ): Promise<JSONResponseUtil> =>
    axiosActions({
      url: `${BASE_MEDIA_URL}/${id}`,
      method: HttpVerbsUtil.DELETE,
      params: force ? { [ApiUrlParamsUtil.force]: FORCE_DELETE_VALUE } : undefined,
    }),
};

export const MediaApiSortingFields = {
  RELEVANCE: 'RELEVANCE',
  NAME: 'NAME',
  CREATION_DATE: 'CREATION_DATE',
  CATEGORY: 'CATEGORY',
  YEAR: 'YEAR',
} as const;
export type MediaApiSortingFields = (typeof MediaApiSortingFields)[keyof typeof MediaApiSortingFields];

export const MediaApiSearchFields = {
  QUERY: 'q',
  CATEGORY_ID: 'categoryId',
  COLLECTION_ID: 'collectionId',
  TAG_ID: 'tagId',
  HAS_TAGS: 'hasTags',
  HAS_IMAGES: 'hasImages',
  TYPE: 'type',
  FORMAT: 'format',
  PLATFORM_ID: 'platformId',
} as const;
export type MediaApiSearchFields = (typeof MediaApiSearchFields)[keyof typeof MediaApiSearchFields];

type SearchFields = { [key in MediaApiSearchFields]?: string };

export type GetMediaTitlesFields = {
  pagination: PaginationUtil;
  direction?: SortingDirectionUtil;
  sortingField?: MediaApiSortingFields;
} & SearchFields;

export const DEFAULT_MEDIA_SORT_FIELD = MediaApiSortingFields.NAME;
export const DEFAULT_MEDIA_SORT_DIRECTION = SortingDirectionUtil.ASC;
