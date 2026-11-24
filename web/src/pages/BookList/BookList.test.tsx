import { screen, userEvent, waitFor } from '@test-utils';
import { BookFormatUtil, SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { mockStore } from '@mocks/mockStore';
import { BookApiSearchFields, BookApiSortingFields } from '@services/bookService/bookService';
import { BOOK_PAGE_SIZE } from '@utils/bookUtils';
import {
  catalogueUrl,
  expectCardsInOrder,
  expectCardsOf,
  filterCatalogueBy,
  namesOf,
  renderSectionPage,
  rowNamed,
  shownCardTexts,
  sortParams,
} from '@test-utils/sectionPage';

const SECTION = SectionUtil.BOOKS;

const renderList = (path: string = catalogueUrl(SECTION)) => renderSectionPage(path);

function booksBy(author: string) {
  const authorId = rowNamed(mockStore.authors, author).id;

  return mockStore.books.filter((book) => book.authorId === authorId);
}

function booksInSeries(series: string) {
  const seriesId = rowNamed(mockStore.series, series).id;

  return mockStore.books.filter((book) => book.seriesId === seriesId);
}

it('lists the first page of seeded books by name, each with its author and series', async () => {
  renderList();

  expect(await screen.findByRole('heading', { level: 1, name: 'Books' })).toBeVisible();
  const cards = await shownCardTexts(SECTION);

  expect(cards).toHaveLength(Number(BOOK_PAGE_SIZE));
  expect(cards[0]).toContain('A Brief History of Time');
  expect(cards.find((card) => card.includes('Mort'))).toContain('Terry Pratchett · Discworld, vol. 4');
});

it('opens the catalogue from the section home', async () => {
  renderList(sectionRoutesPaths(SECTION).HOME);

  expect(await screen.findByRole('heading', { level: 1, name: 'Books' })).toBeVisible();
});

it('narrows to one author with its filter in the filters panel', async () => {
  renderList();

  await filterCatalogueBy(SECTION, 'Author', 'Eiichiro Oda');

  await waitFor(async () => expectCardsOf(await shownCardTexts(SECTION), namesOf(booksBy('Eiichiro Oda'))));
});

it('narrows to one series with its filter in the filters panel', async () => {
  renderList();

  await filterCatalogueBy(SECTION, 'Series', 'Discworld');

  await waitFor(async () => expectCardsOf(await shownCardTexts(SECTION), namesOf(booksInSeries('Discworld'))));
});

it('narrows to one format with its filter in the filters panel', async () => {
  renderList();
  const hardcovers = mockStore.books.filter((book) => book.format === BookFormatUtil.HARDCOVER);

  await filterCatalogueBy(SECTION, 'Book format', 'Hardcover');

  await waitFor(async () => expectCardsOf(await shownCardTexts(SECTION), namesOf(hardcovers)));
});

it('searches by series and sorts by date added', async () => {
  renderList(
    catalogueUrl(SECTION, {
      [BookApiSearchFields.QUERY]: 'mistborn',
      ...sortParams(BookApiSortingFields.CREATION_DATE, SortingDirectionUtil.DESC),
    }),
  );
  const newestFirst = booksInSeries('Mistborn').toSorted((book, other) =>
    other.createdAt.localeCompare(book.createdAt),
  );

  expectCardsInOrder(await shownCardTexts(SECTION), namesOf(newestFirst));
});

it('searches by ISBN, typed with hyphens or not', async () => {
  renderList(catalogueUrl(SECTION, { [BookApiSearchFields.QUERY]: '978-1-56931-901-7' }));

  expect(await shownCardTexts(SECTION)).toEqual([expect.stringContaining('Romance Dawn')]);
});

it('says so and offers to clear the filters when nothing matches', async () => {
  renderList(catalogueUrl(SECTION, { [BookApiSearchFields.QUERY]: 'nothing-like-this' }));

  expect(await screen.findByText('No book matches')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(await shownCardTexts(SECTION)).toHaveLength(Number(BOOK_PAGE_SIZE));
});
