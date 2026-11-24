import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { MOCK_DELAY } from '@mocks/handlers';
import { mockStore } from '@mocks/mockStore';
import { SectionUtil } from '@app-types/utility';
import { inSection, nowIso } from '@mocks/mockStoreUtils';
import {
  attachment,
  CSV_CONTENT_TYPE,
  entriesOf,
  ITEMS_CSV_HEADER,
  toCells,
  toCsv,
  type ExportLine,
} from './entriesExportMockUtils';

const FULL_EXPORT_FILE_NAME = 'my-collection-hub.json';
const ITEMS_CSV_FILE_NAME = 'my-collection-hub-items.csv';

const named = ({ id, name }: { id: number; name: string }) => ({ id, name });

// The items of one section's collections.
function itemsIn(section: SectionUtil) {
  const collectionIds = new Set(inSection(mockStore.collections, section).map((collection) => collection.id));

  return mockStore.items.filter((item) => collectionIds.has(item.collectionId));
}

// An entry's images, as the backup lists them.
function imagesOf(entryId: number) {
  return mockStore.images
    .filter((image) => image.entryId === entryId)
    .map(({ id, url, position }) => ({ id, fileKey: url, position }));
}

// The Funko section's block of the full backup, like the API's.
function funkoSection() {
  return {
    categories: inSection(mockStore.categories, SectionUtil.FUNKO).map(named),
    series: inSection(mockStore.series, SectionUtil.FUNKO).map(named),
    funkos: mockStore.funkos.map(({ section: _section, ...funko }) => ({ ...funko, images: imagesOf(funko.id) })),
    collections: inSection(mockStore.collections, SectionUtil.FUNKO),
    tags: inSection(mockStore.tags, SectionUtil.FUNKO),
    items: itemsIn(SectionUtil.FUNKO),
  };
}

// One line per item of every section, like the API's items CSV.
function itemLines(): ExportLine[] {
  return Object.values(SectionUtil).flatMap((section) =>
    entriesOf(section).flatMap((entry) =>
      mockStore.items.filter((item) => item.entryId === entry.id).map((item) => ({ entry, item })),
    ),
  );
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
    titles: mockStore.mediaTitles.map(({ section: _section, ...title }) => ({ ...title, images: imagesOf(title.id) })),
    collections: inSection(mockStore.collections, SectionUtil.MEDIA),
    tags: inSection(mockStore.tags, SectionUtil.MEDIA),
    items: itemsIn(SectionUtil.MEDIA),
  };
}

// The Games section's block of the full backup, like the API's.
function gamesSection() {
  return {
    categories: inSection(mockStore.categories, SectionUtil.GAMES).map(named),
    platforms: inSection(mockStore.platforms, SectionUtil.GAMES).map(named),
    games: mockStore.games.map(({ section: _section, ...game }) => ({ ...game, images: imagesOf(game.id) })),
    collections: inSection(mockStore.collections, SectionUtil.GAMES),
    tags: inSection(mockStore.tags, SectionUtil.GAMES),
    items: itemsIn(SectionUtil.GAMES),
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
        funko: funkoSection(),
        statues: statuesSection(),
        media: mediaSection(),
        games: gamesSection(),
        lego: legoSection(),
        books: booksSection(),
      },
      { headers: { 'content-disposition': attachment(FULL_EXPORT_FILE_NAME) } },
    );
  }),
  http.get(`${baseUrl}/export/items.csv`, async () => {
    await delay(MOCK_DELAY);

    const csv = toCsv(
      ITEMS_CSV_HEADER,
      itemLines().map((line) => toCells(line, ITEMS_CSV_HEADER)),
    );

    return new HttpResponse(csv, {
      headers: { 'content-type': CSV_CONTENT_TYPE, 'content-disposition': attachment(ITEMS_CSV_FILE_NAME) },
    });
  }),
];
