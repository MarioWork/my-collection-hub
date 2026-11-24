import axios from 'axios';
import { axiosActions } from '@api/axiosActions';
import type { GameApiModel, GameDetailApiModel, GameId } from '@app-types/models';
import {
  ApiUrlParamsUtil,
  FORCE_DELETE_VALUE,
  HttpVerbsUtil,
  SortingDirectionUtil,
  type JSONResponseUtil,
  type PaginationUtil,
  type ResponseWithPaginationUtil,
} from '@app-types/utility';
import type { CreateGame, DeleteGameOptions, UpdateGame } from './gameService.type';

const BASE_GAME_URL = '/games';

export default {
  // `q` searches name, genre, platform, collection and tag; the others narrow one field each (comma lists).
  getGames: async ({
    pagination,
    sortingField,
    direction,
    ...searchFields
  }: GetGamesFields): Promise<ResponseWithPaginationUtil<GameApiModel>> => {
    const response = await axios.get<ResponseWithPaginationUtil<GameApiModel>>(BASE_GAME_URL, {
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

  getGame: async (id: GameId): Promise<GameDetailApiModel> => {
    const response = await axios.get<GameDetailApiModel>(`${BASE_GAME_URL}/${id}`);

    return response.data;
  },

  addGame: async (fields: CreateGame): Promise<JSONResponseUtil<GameApiModel>> =>
    axiosActions<GameApiModel>({ url: BASE_GAME_URL, method: HttpVerbsUtil.POST, data: fields }),

  updateGame: async (id: GameId, fields: UpdateGame): Promise<JSONResponseUtil<GameApiModel>> =>
    axiosActions<GameApiModel>({ url: `${BASE_GAME_URL}/${id}`, method: HttpVerbsUtil.PATCH, data: fields }),

  deleteGame: async (id: GameId, { force = false }: DeleteGameOptions = {}): Promise<JSONResponseUtil> =>
    axiosActions({
      url: `${BASE_GAME_URL}/${id}`,
      method: HttpVerbsUtil.DELETE,
      params: force ? { [ApiUrlParamsUtil.force]: FORCE_DELETE_VALUE } : undefined,
    }),
};

export const GameApiSortingFields = {
  RELEVANCE: 'RELEVANCE',
  NAME: 'NAME',
  CREATION_DATE: 'CREATION_DATE',
  CATEGORY: 'CATEGORY',
  YEAR: 'YEAR',
} as const;
export type GameApiSortingFields = (typeof GameApiSortingFields)[keyof typeof GameApiSortingFields];

export const GameApiSearchFields = {
  QUERY: 'q',
  CATEGORY_ID: 'categoryId',
  COLLECTION_ID: 'collectionId',
  TAG_ID: 'tagId',
  HAS_TAGS: 'hasTags',
  HAS_IMAGES: 'hasImages',
  PLATFORM_ID: 'platformId',
  FORMAT: 'format',
} as const;
export type GameApiSearchFields = (typeof GameApiSearchFields)[keyof typeof GameApiSearchFields];

type SearchFields = { [key in GameApiSearchFields]?: string };

export type GetGamesFields = {
  pagination: PaginationUtil;
  direction?: SortingDirectionUtil;
  sortingField?: GameApiSortingFields;
} & SearchFields;

export const DEFAULT_GAME_SORT_FIELD = GameApiSortingFields.NAME;
export const DEFAULT_GAME_SORT_DIRECTION = SortingDirectionUtil.ASC;
