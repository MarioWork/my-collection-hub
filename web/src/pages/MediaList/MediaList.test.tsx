import { screen, userEvent, waitFor } from '@test-utils';
import { SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { MediaApiSearchFields, MediaApiSortingFields } from '@services/mediaService/mediaService';
import {
  catalogueUrl,
  filterCatalogueBy,
  renderSectionPage,
  shownCardTexts,
  sortParams,
} from '@pages/sectionPageTestUtils';

const SECTION = SectionUtil.MEDIA;
const ZELDA = 'The Legend of Zelda: Tears of the Kingdom';
// The seed's title with no year.
const NO_YEAR_TITLE = 'Spirited Away';

// How many entries the mock seed holds in the section.
const SEED_TITLE_COUNT = 4;

const renderList = (path: string = catalogueUrl(SECTION)) => renderSectionPage(path);

it('lists the seeded titles by name, each with its year and format', async () => {
  renderList();

  expect(await screen.findByRole('heading', { level: 1, name: 'Titles' })).toBeVisible();
  const names = await shownCardTexts(SECTION);

  expect(names).toHaveLength(SEED_TITLE_COUNT);
  expect(names[0]).toContain('Abbey Road');
  expect(names[1]).toContain('Alien');
  expect(names[1]).toContain('1979 · 4K');
});

it('opens the catalogue from the section home', async () => {
  renderList(sectionRoutesPaths(SECTION).HOME);

  expect(await screen.findByRole('heading', { level: 1, name: 'Titles' })).toBeVisible();
});

it('narrows to one type with its filter in the filters panel', async () => {
  renderList();

  await filterCatalogueBy(SECTION, 'Media type', 'Game');

  await waitFor(async () => expect(await shownCardTexts(SECTION)).toEqual([expect.stringContaining(ZELDA)]));
});

it('narrows to one format with its filter in the filters panel', async () => {
  renderList();

  await filterCatalogueBy(SECTION, 'Format', 'Vinyl');

  await waitFor(async () => expect(await shownCardTexts(SECTION)).toEqual([expect.stringContaining('Abbey Road')]));
});

it('narrows to one platform with its filter', async () => {
  renderList();

  await filterCatalogueBy(SECTION, 'Platform', 'Switch');

  await waitFor(async () => expect(await shownCardTexts(SECTION)).toEqual([expect.stringContaining(ZELDA)]));
});

it('sorts by year, newest first, the title with no year last', async () => {
  renderList(catalogueUrl(SECTION, sortParams(MediaApiSortingFields.YEAR, SortingDirectionUtil.DESC)));

  expect(await shownCardTexts(SECTION)).toEqual([
    expect.stringContaining(ZELDA),
    expect.stringContaining('Alien'),
    expect.stringContaining('Abbey Road'),
    expect.stringContaining(NO_YEAR_TITLE),
  ]);
});

it('sorts by year, oldest first, the title with no year still last', async () => {
  renderList(catalogueUrl(SECTION, sortParams(MediaApiSortingFields.YEAR, SortingDirectionUtil.ASC)));

  expect(await shownCardTexts(SECTION)).toEqual([
    expect.stringContaining('Abbey Road'),
    expect.stringContaining('Alien'),
    expect.stringContaining(ZELDA),
    expect.stringContaining(NO_YEAR_TITLE),
  ]);
});

it('searches by platform', async () => {
  renderList(catalogueUrl(SECTION, { [MediaApiSearchFields.QUERY]: 'switch' }));

  expect(await shownCardTexts(SECTION)).toEqual([expect.stringContaining(ZELDA)]);
});

it('says so and offers to clear the filters when nothing matches', async () => {
  renderList(catalogueUrl(SECTION, { [MediaApiSearchFields.QUERY]: 'nothing-like-this' }));

  expect(await screen.findByText('No title matches')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(await shownCardTexts(SECTION)).toHaveLength(SEED_TITLE_COUNT);
});
