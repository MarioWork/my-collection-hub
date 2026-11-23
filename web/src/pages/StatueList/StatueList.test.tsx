import { renderRoutes, screen, userEvent, waitFor, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { liveSectionRoutes } from '@application/routes/featureRoutes/sectionRoutes';
import { sectionRoutesPaths } from '@application/routes/routesUtils';

const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

const renderList = (entry: string = STATUES_PATHS.catalogue.BASE) =>
  renderRoutes(liveSectionRoutes, { initialEntries: [entry] });

async function shownNames(): Promise<string[]> {
  const grid = await screen.findByRole('list', { name: 'Statues' });

  return within(grid)
    .getAllByRole('link')
    .map((link) => link.textContent ?? '');
}

it('lists the seeded statues by name, each with its maker and scale', async () => {
  renderList();

  expect(await screen.findByRole('heading', { level: 1, name: 'Statues' })).toBeVisible();
  const names = await shownNames();

  expect(names).toHaveLength(3);
  expect(names[0]).toContain('Batman Hush');
  expect(names[2]).toContain('Iron Man Mark III');
  expect(names[2]).toContain('Sideshow · 1:4');
});

it('opens the catalogue from the section home', async () => {
  renderList(STATUES_PATHS.HOME);

  expect(await screen.findByRole('heading', { level: 1, name: 'Statues' })).toBeVisible();
});

it('narrows to one maker with its filter in the filters panel', async () => {
  renderList();

  await screen.findByRole('list', { name: 'Statues' });
  await userEvent.click(screen.getByRole('button', { name: 'Filters' }));
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Maker' }), 'Iron Studios');

  await waitFor(async () => expect(await shownNames()).toEqual([expect.stringContaining('Groot')]));
});

it('searches by scale and sorts by date added', async () => {
  renderList(`${STATUES_PATHS.catalogue.BASE}?q=1:4&sorting_fields=CREATION_DATE&direction=DESC`);

  expect(await shownNames()).toEqual([expect.stringContaining('Batman Hush'), expect.stringContaining('Iron Man')]);
});

it('says so and offers to clear the filters when nothing matches', async () => {
  renderList(`${STATUES_PATHS.catalogue.BASE}?q=nothing-like-this`);

  expect(await screen.findByText('No statue matches')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(await shownNames()).toHaveLength(3);
});
