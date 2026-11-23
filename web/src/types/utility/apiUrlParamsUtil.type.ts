// A value set, not a TypeScript enum: erasableSyntaxOnly bans `enum`, and this reads the same at every call site.
export const ApiUrlParamsUtil = {
  sorting_fields: 'sorting_fields',
  sortingDirection: 'direction',
  page: 'page',
  pageSize: 'size',
  // An entry delete's `?force=true`: remove it from its collections first.
  force: 'force',
} as const;

// The value `force` takes to delete an entry that is in collections.
export const FORCE_DELETE_VALUE = 'true';

export type ApiUrlParamsUtil = (typeof ApiUrlParamsUtil)[keyof typeof ApiUrlParamsUtil];
