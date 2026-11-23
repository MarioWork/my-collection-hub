import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { mockStore } from '@mocks/mockStore';
import { SectionUtil } from '@app-types/utility';
import { inSection, nowIso } from '@mocks/mockStoreUtils';
import { attachment, CSV_CONTENT_TYPE, CSV_LINE_BREAK } from './funkosExportMockUtils';

const FULL_EXPORT_FILE_NAME = 'my-collection-hub.json';
const ITEMS_CSV_FILE_NAME = 'items.csv';
// The empty items.csv carries only its header; it has no image_urls column, unlike the funkos export.
const ITEMS_CSV_HEADER =
  'collection,funko_id,name,number,category,series,type,is_chase,exclusive,quantity,condition,purchase_price,purchase_currency,purchased_at,tags,notes';

const named = ({ id, name }: { id: number; name: string }) => ({ id, name });

// The items of one section's collections.
function itemsIn(section: SectionUtil) {
  const collectionIds = new Set(inSection(mockStore.collections, section).map((collection) => collection.id));

  return mockStore.items.filter((item) => collectionIds.has(item.collectionId));
}

// An entry's photos, as the backup lists them.
function imagesOf(entryId: number) {
  return mockStore.images
    .filter((image) => image.entryId === entryId)
    .map(({ id, url, position }) => ({ id, fileKey: url, position }));
}

// The Statues section's block of the full backup, like the API's.
function statuesSection() {
  return {
    categories: inSection(mockStore.categories, SectionUtil.STATUES).map(named),
    makers: inSection(mockStore.makers, SectionUtil.STATUES).map(named),
    scales: inSection(mockStore.scales, SectionUtil.STATUES).map(named),
    statues: mockStore.statues.map(({ section: _section, ...statue }) => ({
      ...statue,
      images: imagesOf(statue.id),
    })),
    collections: inSection(mockStore.collections, SectionUtil.STATUES),
    tags: inSection(mockStore.tags, SectionUtil.STATUES),
    items: itemsIn(SectionUtil.STATUES),
  };
}

// The Media section's block of the full backup, like the API's.
function mediaSection() {
  return {
    categories: inSection(mockStore.categories, SectionUtil.MEDIA).map(named),
    platforms: inSection(mockStore.platforms, SectionUtil.MEDIA).map(named),
    titles: mockStore.mediaTitles.map(({ section: _section, ...title }) => ({ ...title, images: imagesOf(title.id) })),
    collections: inSection(mockStore.collections, SectionUtil.MEDIA),
    tags: inSection(mockStore.tags, SectionUtil.MEDIA),
    items: itemsIn(SectionUtil.MEDIA),
  };
}

// The Lego section's block of the full backup, like the API's.
function legoSection() {
  return {
    categories: inSection(mockStore.categories, SectionUtil.LEGO).map(named),
    sets: mockStore.legoSets.map(({ section: _section, ...legoSet }) => ({ ...legoSet, images: imagesOf(legoSet.id) })),
    collections: inSection(mockStore.collections, SectionUtil.LEGO),
    tags: inSection(mockStore.tags, SectionUtil.LEGO),
    items: itemsIn(SectionUtil.LEGO),
  };
}

// The Books section's block of the full backup, like the API's.
function booksSection() {
  return {
    categories: inSection(mockStore.categories, SectionUtil.BOOKS).map(named),
    authors: inSection(mockStore.authors, SectionUtil.BOOKS).map(named),
    series: inSection(mockStore.series, SectionUtil.BOOKS).map(named),
    books: mockStore.books.map(({ section: _section, ...book }) => ({ ...book, images: imagesOf(book.id) })),
    collections: inSection(mockStore.collections, SectionUtil.BOOKS),
    tags: inSection(mockStore.tags, SectionUtil.BOOKS),
    items: itemsIn(SectionUtil.BOOKS),
  };
}

export default (baseUrl: string) => [
  http.get(`${baseUrl}/export`, async () => {
    await delay(MOCK_DELAY);

    return HttpResponse.json(
      {
        exportedAt: nowIso(),
        categories: inSection(mockStore.categories, SectionUtil.FUNKO).map(named),
        funkos: mockStore.funkos.map(({ section: _section, ...funko }) => funko),
        collections: inSection(mockStore.collections, SectionUtil.FUNKO),
        tags: inSection(mockStore.tags, SectionUtil.FUNKO),
        items: itemsIn(SectionUtil.FUNKO),
        statues: statuesSection(),
        media: mediaSection(),
        lego: legoSection(),
        books: booksSection(),
      },
      { headers: { 'content-disposition': attachment(FULL_EXPORT_FILE_NAME) } },
    );
  }),
  http.get(`${baseUrl}/export/items.csv`, async () => {
    await delay(MOCK_DELAY);

    return new HttpResponse(`${ITEMS_CSV_HEADER}${CSV_LINE_BREAK}`, {
      headers: { 'content-type': CSV_CONTENT_TYPE, 'content-disposition': attachment(ITEMS_CSV_FILE_NAME) },
    });
  }),
];
