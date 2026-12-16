// Row → API model, the way the API's services do it; shared by every handler group.
import type {
  CategoryApiModel,
  CollectionApiModel,
  CollectionItemApiModel,
  EntryDetailsApiModel,
  EntrySummaryApiModel,
  ManagedListValueApiModel,
  StatueApiModel,
  StatueDetailApiModel,
  MediaTitleApiModel,
  MediaTitleDetailApiModel,
  GameApiModel,
  GameDetailApiModel,
  BookApiModel,
  BookDetailApiModel,
  LegoSetApiModel,
  LegoSetDetailApiModel,
  FunkoApiModel,
  FunkoDetailApiModel,
  EntryImageApiModel,
  FunkoSummaryApiModel,
  NamedApiModel,
  SeriesApiModel,
  TagApiModel,
} from '@app-types/models';
import { SectionUtil } from '@app-types/utility';
import { HttpResponse } from 'msw/http';
import {
  BAD_REQUEST_STATUS,
  CONFLICT_STATUS,
  CREATED_STATUS,
  NO_CONTENT_STATUS,
  NOT_FOUND_STATUS,
} from '@utils/httpStatusUtils';
import { SECTION_ENTRY_NOUNS } from '@utils/sectionUtils';
import { entryRows, findEntryRow } from './mockEntries';
import { toPrimaryImage } from './mockImageUtils';
import { mockStore } from './mockStore';
import type {
  MockCategoryRow,
  MockSeriesRow,
  MockCollectionRow,
  MockEntryRow,
  MockFunkoRow,
  MockManagedValueRow,
  MockStatueRow,
  MockGameRow,
  MockMediaTitleRow,
  MockBookRow,
  MockLegoSetRow,
  MockImageRow,
  MockItemRow,
  MockNamedRow,
  MockTagRow,
} from './mockStore.type';

// Whatever HttpResponse.json accepts; msw/http does not export the type by name.
type MockJsonBody = Parameters<typeof HttpResponse.json>[0];

const NOT_FOUND_ERROR_CODE = 'NOT_FOUND';
const CONFLICT_ERROR_CODE = 'CONFLICT';
const IN_COLLECTIONS_ERROR_CODE = 'IN_COLLECTIONS';
export const VALIDATION_ERROR_CODE = 'VALIDATION_ERROR';
const BUILT_IN_COLLECTION_ERROR_CODE = 'BUILT_IN_COLLECTION';

// What the API answers when a unique name is taken.
export const DUPLICATE_CONFLICT_MESSAGE = 'A record with these values already exists';

// What the API answers when its schema refuses a body or a query.
export const VALIDATION_MESSAGE = 'Request validation failed';

// The count is of entries of any section, like the API's.
export function toCategoryModel(row: MockCategoryRow): CategoryApiModel {
  return { ...row, entryCount: entryRows().filter((entry) => entry.categoryId === row.id).length };
}

// A maker, scale or platform, with how many entries use it (`usedIds`: the value each entry points at).
export function toManagedListValueModel(
  row: MockManagedValueRow,
  usedIds: (number | null)[],
): ManagedListValueApiModel {
  return { ...row, entryCount: usedIds.filter((id) => id === row.id).length };
}

export function toSeriesModel(row: MockSeriesRow): SeriesApiModel {
  const entries = [...mockStore.funkos, ...mockStore.books];

  // Funkos or books, like the API's count.
  return { ...row, entryCount: entries.filter((entry) => entry.seriesId === row.id).length };
}

export function toTagModel(row: MockTagRow): TagApiModel {
  return { ...row, itemCount: mockStore.items.filter((item) => item.tagIds.includes(row.id)).length };
}

export function toCollectionModel(row: MockCollectionRow): CollectionApiModel {
  const items = mockStore.items.filter((item) => item.collectionId === row.id);

  return {
    ...row,
    itemCount: items.length,
    totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
    totalSpentCents: items.reduce((sum, item) => sum + (item.purchasePriceCents ?? 0) * item.quantity, 0),
  };
}

function named(row: MockNamedRow | undefined): NamedApiModel {
  return row ? { id: row.id, name: row.name } : { id: 0, name: 'Unknown' };
}

function primaryImageOf(entryId: number) {
  const primary = mockStore.images
    .filter((image) => image.entryId === entryId)
    .sort((first, second) => first.position - second.position || first.id - second.id)[0];

  return toPrimaryImage(primary);
}

function namedOrNull(row: MockNamedRow | undefined): NamedApiModel | null {
  return row ? { id: row.id, name: row.name } : null;
}

function collectionsOf(entryId: number): NamedApiModel[] {
  const collectionIds = new Set(
    mockStore.items.filter((item) => item.entryId === entryId).map((item) => item.collectionId),
  );

  // By name, as the API lists them.
  return mockStore.collections
    .filter((collection) => collectionIds.has(collection.id))
    .sort((first, second) => first.name.localeCompare(second.name))
    .map(named);
}

export function toEntrySummary(row: MockEntryRow): EntrySummaryApiModel {
  return {
    id: row.id,
    section: row.section,
    name: row.name,
    category: namedOrNull(mockStore.categories.find((category) => category.id === row.categoryId)),
    primaryImage: primaryImageOf(row.id),
  };
}

export function toStatueModel(row: MockStatueRow): StatueApiModel {
  return {
    id: row.id,
    name: row.name,
    category: namedOrNull(mockStore.categories.find((category) => category.id === row.categoryId)),
    maker: namedOrNull(mockStore.makers.find((maker) => maker.id === row.makerId)),
    scale: namedOrNull(mockStore.scales.find((scale) => scale.id === row.scaleId)),
    primaryImage: primaryImageOf(row.id),
    collections: collectionsOf(row.id),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function toStatueDetail(row: MockStatueRow): StatueDetailApiModel {
  return { ...toStatueModel(row), images: imagesOf(row.id) };
}

export function toMediaTitleModel(row: MockMediaTitleRow): MediaTitleApiModel {
  return {
    id: row.id,
    name: row.name,
    category: namedOrNull(mockStore.categories.find((category) => category.id === row.categoryId)),
    type: row.type,
    format: row.format,
    year: row.year,
    primaryImage: primaryImageOf(row.id),
    collections: collectionsOf(row.id),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function toMediaTitleDetail(row: MockMediaTitleRow): MediaTitleDetailApiModel {
  return { ...toMediaTitleModel(row), images: imagesOf(row.id) };
}

export function toGameModel(row: MockGameRow): GameApiModel {
  return {
    id: row.id,
    name: row.name,
    category: namedOrNull(mockStore.categories.find((category) => category.id === row.categoryId)),
    platform: namedOrNull(mockStore.platforms.find((platform) => platform.id === row.platformId)),
    format: row.format,
    year: row.year,
    primaryImage: primaryImageOf(row.id),
    collections: collectionsOf(row.id),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function toGameDetail(row: MockGameRow): GameDetailApiModel {
  return { ...toGameModel(row), images: imagesOf(row.id) };
}

export function toLegoSetModel(row: MockLegoSetRow): LegoSetApiModel {
  return {
    id: row.id,
    name: row.name,
    category: namedOrNull(mockStore.categories.find((category) => category.id === row.categoryId)),
    setNumber: row.setNumber,
    pieceCount: row.pieceCount,
    year: row.year,
    primaryImage: primaryImageOf(row.id),
    collections: collectionsOf(row.id),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function toLegoSetDetail(row: MockLegoSetRow): LegoSetDetailApiModel {
  return { ...toLegoSetModel(row), images: imagesOf(row.id) };
}

export function toBookModel(row: MockBookRow): BookApiModel {
  return {
    id: row.id,
    name: row.name,
    category: namedOrNull(mockStore.categories.find((category) => category.id === row.categoryId)),
    author: namedOrNull(mockStore.authors.find((author) => author.id === row.authorId)),
    series: namedOrNull(mockStore.series.find((series) => series.id === row.seriesId)),
    isbn: row.isbn,
    format: row.format,
    volumeNumber: row.volumeNumber,
    primaryImage: primaryImageOf(row.id),
    collections: collectionsOf(row.id),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function toBookDetail(row: MockBookRow): BookDetailApiModel {
  return { ...toBookModel(row), images: imagesOf(row.id) };
}

function imagesOf(entryId: number): EntryImageApiModel[] {
  return mockStore.images
    .filter((image) => image.entryId === entryId)
    .sort((first, second) => first.position - second.position || first.id - second.id)
    .map(toEntryImageModel);
}

export function toFunkoSummary(row: MockFunkoRow): FunkoSummaryApiModel {
  return {
    id: row.id,
    name: row.name,
    number: row.number,
    type: row.type,
    isChase: row.isChase,
    exclusive: row.exclusive,
    category: named(mockStore.categories.find((category) => category.id === row.categoryId)),
    series: named(mockStore.series.find((series) => series.id === row.seriesId)),
    primaryImage: primaryImageOf(row.id),
  };
}

export function toFunkoModel(row: MockFunkoRow): FunkoApiModel {
  return {
    ...toFunkoSummary(row),
    barcode: row.barcode,
    collections: collectionsOf(row.id),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

// An image row as the entry endpoints answer it: without the column only the store keeps.
export function toEntryImageModel({ entryId: _entryId, ...image }: MockImageRow): EntryImageApiModel {
  return image;
}

export function toFunkoDetail(row: MockFunkoRow): FunkoDetailApiModel {
  return {
    ...toFunkoModel(row),
    images: imagesOf(row.id),
  };
}

// Each section's details of one of its entries, as an item carries them; undefined when its row is gone.
const ENTRY_DETAILS_READERS: Record<SectionUtil, (entryId: number) => EntryDetailsApiModel | undefined> = {
  [SectionUtil.FUNKO]: (entryId) => {
    const row = mockStore.funkos.find((candidate) => candidate.id === entryId);

    if (!row) return undefined;

    const { number, type, series, isChase, exclusive } = toFunkoSummary(row);

    return { section: SectionUtil.FUNKO, number, type, series, isChase, exclusive };
  },
  [SectionUtil.STATUES]: (entryId) => {
    const row = mockStore.statues.find((candidate) => candidate.id === entryId);

    if (!row) return undefined;

    const { maker, scale } = toStatueModel(row);

    return { section: SectionUtil.STATUES, maker, scale };
  },
  [SectionUtil.BOOKS]: (entryId) => {
    const row = mockStore.books.find((candidate) => candidate.id === entryId);

    if (!row) return undefined;

    const { author, series, format, volumeNumber } = toBookModel(row);

    return { section: SectionUtil.BOOKS, author, series, format, volumeNumber };
  },
  [SectionUtil.MEDIA]: (entryId) => {
    const row = mockStore.mediaTitles.find((candidate) => candidate.id === entryId);

    if (!row) return undefined;

    const { type, format, year } = toMediaTitleModel(row);

    return { section: SectionUtil.MEDIA, type, format, year };
  },
  [SectionUtil.GAMES]: (entryId) => {
    const row = mockStore.games.find((candidate) => candidate.id === entryId);

    if (!row) return undefined;

    const { platform, format, year } = toGameModel(row);

    return { section: SectionUtil.GAMES, platform, format, year };
  },
  [SectionUtil.LEGO]: (entryId) => {
    const row = mockStore.legoSets.find((candidate) => candidate.id === entryId);

    if (!row) return undefined;

    const { setNumber, pieceCount, year } = toLegoSetModel(row);

    return { section: SectionUtil.LEGO, setNumber, pieceCount, year };
  },
};

// An entry's section details, as an item or a search hit carries them. Like the API's 500: every entry has its
// section's details row. MSW answers a thrown handler error with a 500.
export function toEntryDetails(entry: MockEntryRow): EntryDetailsApiModel {
  const details = ENTRY_DETAILS_READERS[entry.section](entry.id);

  if (!details) throw new Error(`Entry ${entry.id} has no ${entry.section} details row`);

  return details;
}

export function toItemModel(row: MockItemRow): CollectionItemApiModel | undefined {
  const entry = findEntryRow(row.entryId);

  if (!entry) return undefined;

  const details = toEntryDetails(entry);

  return {
    id: row.id,
    collection: named(mockStore.collections.find((collection) => collection.id === row.collectionId)),
    entry: toEntrySummary(entry),
    details,
    quantity: row.quantity,
    condition: row.condition,
    purchasePriceCents: row.purchasePriceCents,
    purchaseCurrency: row.purchaseCurrency,
    purchasedAt: row.purchasedAt,
    notes: row.notes,
    tags: mockStore.tags.filter((tag) => row.tagIds.includes(tag.id)).map(named),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

// The API's error envelope.
export function errorResponse(status: number, code: string, message: string, existingId?: number): Response {
  return HttpResponse.json({ code, message, existingId }, { status });
}

export function created(body: MockJsonBody): Response {
  return HttpResponse.json(body, { status: CREATED_STATUS });
}

export function noContent(): Response {
  return new HttpResponse(null, { status: NO_CONTENT_STATUS });
}

export function notFound(entity: string, id: string | number): Response {
  return errorResponse(NOT_FOUND_STATUS, NOT_FOUND_ERROR_CODE, `${entity} ${id} not found`);
}

// The 404 for an entry, named the way the API names one of its section's ("Statue 9 not found", "Set 9 not found").
export function entryNotFound(section: SectionUtil, id: string | number): Response {
  const noun = SECTION_ENTRY_NOUNS[section];

  return notFound(`${noun.charAt(0).toUpperCase()}${noun.slice(1)}`, id);
}

// What the API answers when an item write names tags it cannot carry: 404 for a tag that does not exist, 400 for one
// of another section than the item's collection. Undefined when every tag fits.
export function refuseTags(tagIds: number[], section: SectionUtil): Response | undefined {
  const uniqueIds = [...new Set(tagIds)];
  const missingIds = uniqueIds.filter((tagId) => !mockStore.tags.some((tag) => tag.id === tagId));

  if (missingIds.length > 0) return notFound('Tag', missingIds.join(', '));

  const otherSectionIds = uniqueIds.filter((tagId) =>
    mockStore.tags.some((tag) => tag.id === tagId && tag.section !== section),
  );

  if (otherSectionIds.length > 0) {
    return badRequest(`Tag ${otherSectionIds.join(', ')} belongs to another section than the item`);
  }

  return undefined;
}

// The 400 the API answers when an item's collection is in another section than its entry; undefined when they match.
export function refuseCollectionOfOtherSection(
  collection: MockCollectionRow,
  entry: MockEntryRow,
): Response | undefined {
  const isSameSection = collection.section === entry.section;

  if (isSameSection) return undefined;

  return badRequest(`Collection ${collection.id} is in another section than the entry`);
}

export function conflict(message: string, existingId?: number): Response {
  return errorResponse(CONFLICT_STATUS, CONFLICT_ERROR_CODE, message, existingId);
}

// The 409 for deleting Owned or the Wishlist, built into every section.
export function builtInCollection(name: string): Response {
  return HttpResponse.json(
    { code: BUILT_IN_COLLECTION_ERROR_CODE, message: `"${name}" is built in and cannot be deleted` },
    { status: CONFLICT_STATUS },
  );
}

// The 409 for an entry still in collections.
export function inCollections(message: string): Response {
  return HttpResponse.json({ code: IN_COLLECTIONS_ERROR_CODE, message }, { status: CONFLICT_STATUS });
}

export function badRequest(message: string): Response {
  return errorResponse(BAD_REQUEST_STATUS, VALIDATION_ERROR_CODE, message);
}
