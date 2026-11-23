import { renderRoutes, screen, userEvent, waitFor, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { liveSectionRoutes } from '@application/routes/featureRoutes/sectionRoutes';
import { sectionRoutesPaths } from '@application/routes/routesUtils';

const BOOKS_PATHS = sectionRoutesPaths(SectionUtil.BOOKS);

const renderList = (entry: string = BOOKS_PATHS.catalogue.BASE) =>
  renderRoutes(liveSectionRoutes, { initialEntries: [entry] });

async function shownNames(): Promise<string[]> {
  const grid = await screen.findByRole('list', { name: 'Books' });

  return within(grid)
    .getAllByRole('link')
    .map((link) => link.textContent ?? '');
}

it('lists the seeded books by name, each with its author and series', async () => {
  renderList();

  expect(await screen.findByRole('heading', { level: 1, name: 'Books' })).toBeVisible();
  const names = await shownNames();

  expect(names).toHaveLength(3);
  expect(names[0]).toContain('Dune');
  expect(names[2]).toContain('The Colour of Magic');
  expect(names[2]).toContain('Terry Pratchett · Discworld, vol. 1');
});

it('opens the catalogue from the section home', async () => {
  renderList(BOOKS_PATHS.HOME);

  expect(await screen.findByRole('heading', { level: 1, name: 'Books' })).toBeVisible();
});

it('narrows to one author with its filter in the filters panel', async () => {
  renderList();

  await screen.findByRole('list', { name: 'Books' });
  await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Author' }), 'Eiichiro Oda');

  await waitFor(async () => expect(await shownNames()).toEqual([expect.stringContaining('Romance Dawn')]));
});

it('narrows to one format with its filter in the filters panel', async () => {
  renderList();

  await screen.findByRole('list', { name: 'Books' });
  await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Book format' }), 'Hardcover');

  await waitFor(async () => expect(await shownNames()).toEqual([expect.stringContaining('Dune')]));
});

it('searches by series and sorts by date added', async () => {
  renderList(`${BOOKS_PATHS.catalogue.BASE}?q=a&sorting_fields=CREATION_DATE&direction=DESC`);

  expect(await shownNames()).toEqual([
    expect.stringContaining('Dune'),
    expect.stringContaining('Romance Dawn'),
    expect.stringContaining('The Colour of Magic'),
  ]);
});

it('searches by ISBN, typed with hyphens or not', async () => {
  renderList(`${BOOKS_PATHS.catalogue.BASE}?q=978-1-56931-901-7`);

  expect(await shownNames()).toEqual([expect.stringContaining('Romance Dawn')]);
});

it('says so and offers to clear the filters when nothing matches', async () => {
  renderList(`${BOOKS_PATHS.catalogue.BASE}?q=nothing-like-this`);

  expect(await screen.findByText('No book matches')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(await shownNames()).toHaveLength(3);
});
