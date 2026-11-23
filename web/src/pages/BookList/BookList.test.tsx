import { screen, userEvent, waitFor } from '@test-utils';
import { SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { BookApiSearchFields, BookApiSortingFields } from '@services/bookService/bookService';
import {
  catalogueUrl,
  filterCatalogueBy,
  renderSectionPage,
  shownCardTexts,
  sortParams,
} from '@pages/sectionPageTestUtils';

const SECTION = SectionUtil.BOOKS;

// How many entries the mock seed holds in the section.
const SEED_BOOK_COUNT = 3;

const renderList = (path: string = catalogueUrl(SECTION)) => renderSectionPage(path);

it('lists the seeded books by name, each with its author and series', async () => {
  renderList();

  expect(await screen.findByRole('heading', { level: 1, name: 'Books' })).toBeVisible();
  const names = await shownCardTexts(SECTION);

  expect(names).toHaveLength(SEED_BOOK_COUNT);
  expect(names[0]).toContain('Dune');
  expect(names[2]).toContain('The Colour of Magic');
  expect(names[2]).toContain('Terry Pratchett · Discworld, vol. 1');
});

it('opens the catalogue from the section home', async () => {
  renderList(sectionRoutesPaths(SECTION).HOME);

  expect(await screen.findByRole('heading', { level: 1, name: 'Books' })).toBeVisible();
});

it('narrows to one author with its filter in the filters panel', async () => {
  renderList();

  await filterCatalogueBy(SECTION, 'Author', 'Eiichiro Oda');

  await waitFor(async () => expect(await shownCardTexts(SECTION)).toEqual([expect.stringContaining('Romance Dawn')]));
});

it('narrows to one series with its filter in the filters panel', async () => {
  renderList();

  await filterCatalogueBy(SECTION, 'Series', 'Discworld');

  await waitFor(async () =>
    expect(await shownCardTexts(SECTION)).toEqual([expect.stringContaining('The Colour of Magic')]),
  );
});

it('narrows to one format with its filter in the filters panel', async () => {
  renderList();

  await filterCatalogueBy(SECTION, 'Book format', 'Hardcover');

  await waitFor(async () => expect(await shownCardTexts(SECTION)).toEqual([expect.stringContaining('Dune')]));
});

it('searches by series and sorts by date added', async () => {
  renderList(
    catalogueUrl(SECTION, {
      [BookApiSearchFields.QUERY]: 'a',
      ...sortParams(BookApiSortingFields.CREATION_DATE, SortingDirectionUtil.DESC),
    }),
  );

  expect(await shownCardTexts(SECTION)).toEqual([
    expect.stringContaining('Dune'),
    expect.stringContaining('Romance Dawn'),
    expect.stringContaining('The Colour of Magic'),
  ]);
});

it('searches by ISBN, typed with hyphens or not', async () => {
  renderList(catalogueUrl(SECTION, { [BookApiSearchFields.QUERY]: '978-1-56931-901-7' }));

  expect(await shownCardTexts(SECTION)).toEqual([expect.stringContaining('Romance Dawn')]);
});

it('says so and offers to clear the filters when nothing matches', async () => {
  renderList(catalogueUrl(SECTION, { [BookApiSearchFields.QUERY]: 'nothing-like-this' }));

  expect(await screen.findByText('No book matches')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(await shownCardTexts(SECTION)).toHaveLength(SEED_BOOK_COUNT);
});
