import axios from 'axios';
import { axiosActions } from '@api/axiosActions';
import type { ManagedListValueApiModel } from '@app-types/models';
import {
  ApiUrlParamsUtil,
  HttpVerbsUtil,
  type JSONResponseUtil,
  type PaginationUtil,
  type ResponseWithPaginationUtil,
  type SectionUtil,
  type SortingDirectionUtil,
} from '@app-types/utility';
import type { CreateManagedValue, UpdateManagedValue } from './managedValueService.type';

const BASE_MAKERS_URL = '/makers';
const BASE_SCALES_URL = '/scales';
const BASE_PLATFORMS_URL = '/platforms';
const BASE_AUTHORS_URL = '/authors';

// The lists the API serves through its one managed-list module, each under its own path. Books adds its authors
// here.
export const ManagedValueApiLists = {
  MAKERS: 'MAKERS',
  SCALES: 'SCALES',
  PLATFORMS: 'PLATFORMS',
  AUTHORS: 'AUTHORS',
} as const;
export type ManagedValueApiLists = (typeof ManagedValueApiLists)[keyof typeof ManagedValueApiLists];

const LIST_URLS: Record<ManagedValueApiLists, string> = {
  [ManagedValueApiLists.MAKERS]: BASE_MAKERS_URL,
  [ManagedValueApiLists.SCALES]: BASE_SCALES_URL,
  [ManagedValueApiLists.PLATFORMS]: BASE_PLATFORMS_URL,
  [ManagedValueApiLists.AUTHORS]: BASE_AUTHORS_URL,
};

export default {
  getManagedValues: async (
    list: ManagedValueApiLists,
    { section, pagination, sortingField, direction, ...searchFields }: GetManagedValuesFields,
  ): Promise<ResponseWithPaginationUtil<ManagedListValueApiModel>> => {
    const response = await axios.get<ResponseWithPaginationUtil<ManagedListValueApiModel>>(LIST_URLS[list], {
      params: {
        [ApiUrlParamsUtil.page]: pagination.page,
        [ApiUrlParamsUtil.pageSize]: pagination.size,
        [ApiUrlParamsUtil.sorting_fields]: sortingField,
        [ApiUrlParamsUtil.sortingDirection]: direction,
        section,
        ...searchFields,
      },
    });

    return response.data;
  },

  addManagedValue: async (
    list: ManagedValueApiLists,
    fields: CreateManagedValue,
  ): Promise<JSONResponseUtil<ManagedListValueApiModel>> =>
    axiosActions<ManagedListValueApiModel>({ url: LIST_URLS[list], method: HttpVerbsUtil.POST, data: fields }),

  updateManagedValue: async (
    list: ManagedValueApiLists,
    id: ManagedListValueApiModel['id'],
    fields: UpdateManagedValue,
  ): Promise<JSONResponseUtil<ManagedListValueApiModel>> =>
    axiosActions<ManagedListValueApiModel>({
      url: `${LIST_URLS[list]}/${id}`,
      method: HttpVerbsUtil.PATCH,
      data: fields,
    }),

  deleteManagedValue: async (
    list: ManagedValueApiLists,
    id: ManagedListValueApiModel['id'],
  ): Promise<JSONResponseUtil> => axiosActions({ url: `${LIST_URLS[list]}/${id}`, method: HttpVerbsUtil.DELETE }),
};

export const ManagedValueApiSortingFields = {
  NAME: 'NAME',
  CREATION_DATE: 'CREATION_DATE',
} as const;
export type ManagedValueApiSortingFields =
  (typeof ManagedValueApiSortingFields)[keyof typeof ManagedValueApiSortingFields];

export const ManagedValueApiSearchFields = {
  NAME: 'name',
} as const;
export type ManagedValueApiSearchFields =
  (typeof ManagedValueApiSearchFields)[keyof typeof ManagedValueApiSearchFields];

type SearchFields = { [key in ManagedValueApiSearchFields]?: string };

export type GetManagedValuesFields = {
  // Whose list: always named, the API refuses a request without it.
  section: SectionUtil;
  pagination: PaginationUtil;
  direction?: SortingDirectionUtil;
  sortingField?: ManagedValueApiSortingFields;
} & SearchFields;

export const DEFAULT_MANAGED_VALUE_SORT_FIELD = ManagedValueApiSortingFields.NAME;
