import { renderRoutes, screen, userEvent, waitFor, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { liveSectionRoutes } from '@application/routes/featureRoutes/sectionRoutes';
import { sectionRoutesPaths } from '@application/routes/routesUtils';

const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);

const renderList = (entry: string = LEGO_PATHS.catalogue.BASE) =>
  renderRoutes(liveSectionRoutes, { initialEntries: [entry] });

async function shownNames(): Promise<string[]> {
  const grid = await screen.findByRole('list', { name: 'Sets' });

  return within(grid)
    .getAllByRole('link')
    .map((link) => link.textContent ?? '');
}

it('lists the seeded sets by name, each with its set number and year', async () => {
  renderList();

  expect(await screen.findByRole('heading', { level: 1, name: 'Sets' })).toBeVisible();
  const names = await shownNames();

  expect(names).toHaveLength(3);
  expect(names[0]).toContain('Bonsai Tree');
  expect(names[1]).toContain('75192 · 2017');
});

it('opens the catalogue from the section home', async () => {
  renderList(LEGO_PATHS.HOME);

  expect(await screen.findByRole('heading', { level: 1, name: 'Sets' })).toBeVisible();
});

it('narrows to one theme with its filter in the filters panel', async () => {
  renderList();

  await screen.findByRole('list', { name: 'Sets' });
  await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Theme' }), 'Icons');

  await waitFor(async () => expect(await shownNames()).toEqual([expect.stringContaining('Titanic')]));
});

it('searches by set number', async () => {
  renderList(`${LEGO_PATHS.catalogue.BASE}?q=10294`);

  expect(await shownNames()).toEqual([expect.stringContaining('Titanic')]);
});

it('sorts by set number', async () => {
  renderList(`${LEGO_PATHS.catalogue.BASE}?sorting_fields=SET_NUMBER&direction=DESC`);

  expect(await shownNames()).toEqual([
    expect.stringContaining('Millennium Falcon'),
    expect.stringContaining('Titanic'),
    expect.stringContaining('Bonsai Tree'),
  ]);
});

it('sorts by year, oldest first', async () => {
  renderList(`${LEGO_PATHS.catalogue.BASE}?sorting_fields=YEAR&direction=ASC`);

  expect(await shownNames()).toEqual([
    expect.stringContaining('Millennium Falcon'),
    expect.stringContaining('Bonsai Tree'),
    expect.stringContaining('Titanic'),
  ]);
});

it('says so and offers to clear the filters when nothing matches', async () => {
  renderList(`${LEGO_PATHS.catalogue.BASE}?q=nothing-like-this`);

  expect(await screen.findByText('No set matches')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(await shownNames()).toHaveLength(3);
});
