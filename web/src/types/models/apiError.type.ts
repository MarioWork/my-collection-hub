import type { NamedApiModel } from './namedApiModel.type';

// The API's error envelope, mapped once in axiosActions. `existingId` comes with a 409 for a duplicate, `entryIds`
// with a 409 LAST_COPY.
export type ApiErrorIssue = {
  path: string;
  message: string;
};

export type ApiError = {
  statusCode?: number;
  code?: string;
  message?: string;
  existingId?: number;
  issues?: ApiErrorIssue[];
  // With a 409 LAST_COPY: the entries the write would leave with no copy (ids, and ids with names).
  entryIds?: number[];
  entries?: NamedApiModel[];
};
