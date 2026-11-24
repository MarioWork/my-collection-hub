// What an entries export can be narrowed to (one category, series, maker, scale, platform, author, collection, tag
// or entry of a section), and the query param the API reads for each.
export const ExportScopeUtil = {
  CATEGORY: 'categoryId',
  SERIES: 'seriesId',
  MAKER: 'makerId',
  SCALE: 'scaleId',
  PLATFORM: 'platformId',
  AUTHOR: 'authorId',
  COLLECTION: 'collectionId',
  TAG: 'tagId',
  ENTRY: 'entryId',
} as const;

export type ExportScopeUtil = (typeof ExportScopeUtil)[keyof typeof ExportScopeUtil];
