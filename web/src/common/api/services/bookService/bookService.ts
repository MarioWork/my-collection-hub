import axios from 'axios';
import { axiosActions } from '@api/axiosActions';
import { FORCE_PARAM, FORCE_VALUE } from '@api/forceDeleteParams';
import type { BookApiModel, BookDetailApiModel, BookId } from '@app-types/models';
import {
  ApiUrlParamsUtil,
  HttpVerbsUtil,
  SortingDirectionUtil,
  type JSONResponseUtil,
  type PaginationUtil,
  type ResponseWithPaginationUtil,
} from '@app-types/utility';
import type { CreateBook, DeleteBookOptions, UpdateBook } from './bookService.type';

const BASE_BOOKS_URL = '/books';

export default {
  // `q` searches name, category, author, series, ISBN, collection and tag; the ids narrow one field each.
  getBooks: async ({
    pagination,
    sortingField,
    direction,
    ...searchFields
  }: GetBooksFields): Promise<ResponseWithPaginationUtil<BookApiModel>> => {
    const response = await axios.get<ResponseWithPaginationUtil<BookApiModel>>(BASE_BOOKS_URL, {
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

  getBook: async (id: BookId): Promise<BookDetailApiModel> => {
    const response = await axios.get<BookDetailApiModel>(`${BASE_BOOKS_URL}/${id}`);

    return response.data;
  },

  addBook: async (fields: CreateBook): Promise<JSONResponseUtil<BookApiModel>> =>
    axiosActions<BookApiModel>({ url: BASE_BOOKS_URL, method: HttpVerbsUtil.POST, data: fields }),

  updateBook: async (id: BookId, fields: UpdateBook): Promise<JSONResponseUtil<BookApiModel>> =>
    axiosActions<BookApiModel>({ url: `${BASE_BOOKS_URL}/${id}`, method: HttpVerbsUtil.PATCH, data: fields }),

  deleteBook: async (id: BookId, { force = false }: DeleteBookOptions = {}): Promise<JSONResponseUtil> =>
    axiosActions({
      url: `${BASE_BOOKS_URL}/${id}`,
      method: HttpVerbsUtil.DELETE,
      params: force ? { [FORCE_PARAM]: FORCE_VALUE } : undefined,
    }),
};

export const BookApiSortingFields = {
  NAME: 'NAME',
  CREATION_DATE: 'CREATION_DATE',
} as const;
export type BookApiSortingFields = (typeof BookApiSortingFields)[keyof typeof BookApiSortingFields];

export const BookApiSearchFields = {
  QUERY: 'q',
  CATEGORY_ID: 'categoryId',
  COLLECTION_ID: 'collectionId',
  TAG_ID: 'tagId',
  AUTHOR_ID: 'authorId',
  SERIES_ID: 'seriesId',
  FORMAT: 'format',
} as const;
export type BookApiSearchFields = (typeof BookApiSearchFields)[keyof typeof BookApiSearchFields];

type SearchFields = { [key in BookApiSearchFields]?: string };

export type GetBooksFields = {
  pagination: PaginationUtil;
  direction?: SortingDirectionUtil;
  sortingField?: BookApiSortingFields;
} & SearchFields;

export const DEFAULT_BOOK_SORT_FIELD = BookApiSortingFields.NAME;
export const DEFAULT_BOOK_SORT_DIRECTION = SortingDirectionUtil.ASC;
