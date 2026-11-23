import { renderRoutes, screen, userEvent, waitFor, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { liveSectionRoutes } from '@application/routes/featureRoutes/sectionRoutes';
import { sectionRoutesPaths } from '@application/routes/routesUtils';

const MEDIA_PATHS = sectionRoutesPaths(SectionUtil.MEDIA);
const ZELDA = 'The Legend of Zelda: Tears of the Kingdom';

const renderList = (entry: string = MEDIA_PATHS.catalogue.BASE) =>
  renderRoutes(liveSectionRoutes, { initialEntries: [entry] });

async function shownNames(): Promise<string[]> {
  const grid = await screen.findByRole('list', { name: 'Titles' });

  return within(grid)
    .getAllByRole('link')
    .map((link) => link.textContent ?? '');
}

it('lists the seeded titles by name, each with its year and format', async () => {
  renderList();

  expect(await screen.findByRole('heading', { level: 1, name: 'Titles' })).toBeVisible();
  const names = await shownNames();

  expect(names).toHaveLength(3);
  expect(names[0]).toContain('Abbey Road');
  expect(names[1]).toContain('Alien');
  expect(names[1]).toContain('1979 · 4K');
});

it('opens the catalogue from the section home', async () => {
  renderList(MEDIA_PATHS.HOME);

  expect(await screen.findByRole('heading', { level: 1, name: 'Titles' })).toBeVisible();
});

it('narrows to one type with its filter in the filters panel', async () => {
  renderList();

  await screen.findByRole('list', { name: 'Titles' });
  await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Media type' }), 'Game');

  await waitFor(async () => expect(await shownNames()).toEqual([expect.stringContaining(ZELDA)]));
});

it('narrows to one platform with its filter', async () => {
  renderList();

  await screen.findByRole('list', { name: 'Titles' });
  await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Platform' }), 'Switch');

  await waitFor(async () => expect(await shownNames()).toEqual([expect.stringContaining(ZELDA)]));
});

it('sorts by year, newest first', async () => {
  renderList(`${MEDIA_PATHS.catalogue.BASE}?sorting_fields=YEAR&direction=DESC`);

  expect(await shownNames()).toEqual([
    expect.stringContaining(ZELDA),
    expect.stringContaining('Alien'),
    expect.stringContaining('Abbey Road'),
  ]);
});

it('searches by platform', async () => {
  renderList(`${MEDIA_PATHS.catalogue.BASE}?q=switch`);

  expect(await shownNames()).toEqual([expect.stringContaining(ZELDA)]);
});

it('says so and offers to clear the filters when nothing matches', async () => {
  renderList(`${MEDIA_PATHS.catalogue.BASE}?q=nothing-like-this`);

  expect(await screen.findByText('No title matches')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(await shownNames()).toHaveLength(3);
});
