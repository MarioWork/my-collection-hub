import { screen, userEvent, waitFor } from '@test-utils';
import { SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { StatueApiSearchFields, StatueApiSortingFields } from '@services/statueService/statueService';
import {
  catalogueUrl,
  filterCatalogueBy,
  renderSectionPage,
  shownEntryNames,
  sortParams,
} from '@pages/sectionPageTestUtils';

const SECTION = SectionUtil.STATUES;

const renderList = (path: string = catalogueUrl(SECTION)) => renderSectionPage(path);

it('lists the seeded statues by name, each with its maker and scale', async () => {
  renderList();

  expect(await screen.findByRole('heading', { level: 1, name: 'Statues' })).toBeVisible();
  const names = await shownEntryNames(SECTION);

  expect(names).toHaveLength(3);
  expect(names[0]).toContain('Batman Hush');
  expect(names[2]).toContain('Iron Man Mark III');
  expect(names[2]).toContain('Sideshow · 1:4');
});

it('opens the catalogue from the section home', async () => {
  renderList(sectionRoutesPaths(SECTION).HOME);

  expect(await screen.findByRole('heading', { level: 1, name: 'Statues' })).toBeVisible();
});

it('narrows to one maker with its filter in the filters panel', async () => {
  renderList();

  await filterCatalogueBy(SECTION, 'Maker', 'Iron Studios');

  await waitFor(async () => expect(await shownEntryNames(SECTION)).toEqual([expect.stringContaining('Groot')]));
});

it('narrows to one scale with its filter in the filters panel', async () => {
  renderList();

  await filterCatalogueBy(SECTION, 'Scale', '1:4');

  await waitFor(async () =>
    expect(await shownEntryNames(SECTION)).toEqual([
      expect.stringContaining('Batman Hush'),
      expect.stringContaining('Iron Man Mark III'),
    ]),
  );
});

it('searches by scale and sorts by date added', async () => {
  renderList(
    catalogueUrl(SECTION, {
      [StatueApiSearchFields.QUERY]: '1:4',
      ...sortParams(StatueApiSortingFields.CREATION_DATE, SortingDirectionUtil.DESC),
    }),
  );

  expect(await shownEntryNames(SECTION)).toEqual([
    expect.stringContaining('Batman Hush'),
    expect.stringContaining('Iron Man'),
  ]);
});

it('says so and offers to clear the filters when nothing matches', async () => {
  renderList(catalogueUrl(SECTION, { [StatueApiSearchFields.QUERY]: 'nothing-like-this' }));

  expect(await screen.findByText('No statue matches')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(await shownEntryNames(SECTION)).toHaveLength(3);
});
