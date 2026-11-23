import { screen, userEvent, waitFor } from '@test-utils';
import { SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { LegoSetApiSearchFields, LegoSetApiSortingFields } from '@services/legoSetService/legoSetService';
import {
  catalogueUrl,
  filterCatalogueBy,
  renderSectionPage,
  shownCardTexts,
  sortParams,
} from '@pages/sectionPageTestUtils';

const SECTION = SectionUtil.LEGO;
// The seed's set with no set number and no year.
const BARE_SET = 'Loose Bricks';

// How many entries the mock seed holds in the section.
const SEED_SET_COUNT = 4;

const renderList = (path: string = catalogueUrl(SECTION)) => renderSectionPage(path);

it('lists the seeded sets by name, each with its set number and year', async () => {
  renderList();

  expect(await screen.findByRole('heading', { level: 1, name: 'Sets' })).toBeVisible();
  const names = await shownCardTexts(SECTION);

  expect(names).toHaveLength(SEED_SET_COUNT);
  expect(names[0]).toContain('Bonsai Tree');
  expect(names[2]).toContain('75192 · 2017');
});

it('opens the catalogue from the section home', async () => {
  renderList(sectionRoutesPaths(SECTION).HOME);

  expect(await screen.findByRole('heading', { level: 1, name: 'Sets' })).toBeVisible();
});

it('narrows to one theme with its filter in the filters panel', async () => {
  renderList();

  await filterCatalogueBy(SECTION, 'Theme', 'Icons');

  await waitFor(async () => expect(await shownCardTexts(SECTION)).toEqual([expect.stringContaining('Titanic')]));
});

it('searches by set number', async () => {
  renderList(catalogueUrl(SECTION, { [LegoSetApiSearchFields.QUERY]: '10294' }));

  expect(await shownCardTexts(SECTION)).toEqual([expect.stringContaining('Titanic')]);
});

it('sorts by set number, the set with none last', async () => {
  renderList(catalogueUrl(SECTION, sortParams(LegoSetApiSortingFields.SET_NUMBER, SortingDirectionUtil.DESC)));

  expect(await shownCardTexts(SECTION)).toEqual([
    expect.stringContaining('Millennium Falcon'),
    expect.stringContaining('Titanic'),
    expect.stringContaining('Bonsai Tree'),
    expect.stringContaining(BARE_SET),
  ]);
});

it('sorts by year, oldest first, the set with none last', async () => {
  renderList(catalogueUrl(SECTION, sortParams(LegoSetApiSortingFields.YEAR, SortingDirectionUtil.ASC)));

  expect(await shownCardTexts(SECTION)).toEqual([
    expect.stringContaining('Millennium Falcon'),
    expect.stringContaining('Bonsai Tree'),
    expect.stringContaining('Titanic'),
    expect.stringContaining(BARE_SET),
  ]);
});

it('sorts by year, newest first, the set with none still last', async () => {
  renderList(catalogueUrl(SECTION, sortParams(LegoSetApiSortingFields.YEAR, SortingDirectionUtil.DESC)));

  expect(await shownCardTexts(SECTION)).toEqual([
    expect.stringContaining('Bonsai Tree'),
    expect.stringContaining('Titanic'),
    expect.stringContaining('Millennium Falcon'),
    expect.stringContaining(BARE_SET),
  ]);
});

it('says so and offers to clear the filters when nothing matches', async () => {
  renderList(catalogueUrl(SECTION, { [LegoSetApiSearchFields.QUERY]: 'nothing-like-this' }));

  expect(await screen.findByText('No set matches')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(await shownCardTexts(SECTION)).toHaveLength(SEED_SET_COUNT);
});
