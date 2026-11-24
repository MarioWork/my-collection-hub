import { screen, userEvent, waitFor } from '@test-utils';
import { MediaFormatUtil, MediaTypeUtil, SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { mockStore } from '@mocks/mockStore';
import { MediaApiSearchFields, MediaApiSortingFields } from '@services/mediaService/mediaService';
import { MEDIA_PAGE_SIZE } from '@utils/mediaUtils';
import {
  catalogueUrl,
  expectCardsOf,
  expectLastCardsOf,
  filterCatalogueBy,
  lastPageParams,
  namesOf,
  renderSectionPage,
  rowNamed,
  shownCardTexts,
  sortParams,
} from '@test-utils/sectionPage';

const SECTION = SectionUtil.MEDIA;

const renderList = (path: string = catalogueUrl(SECTION)) => renderSectionPage(path);

function titlesOn(platform: string) {
  const platformId = rowNamed(mockStore.platforms, platform).id;

  return mockStore.mediaTitles.filter((title) => title.platformId === platformId);
}

const titlesWithNoYear = () => namesOf(mockStore.mediaTitles.filter((title) => title.year === null));

// The year sort's last page: the titles with no year come last whichever way it goes.
function renderLastPageByYear(direction: SortingDirectionUtil) {
  renderList(
    catalogueUrl(SECTION, {
      ...sortParams(MediaApiSortingFields.YEAR, direction),
      ...lastPageParams(mockStore.mediaTitles.length, MEDIA_PAGE_SIZE),
    }),
  );
}

it('lists the first page of seeded titles by name, each with its year and format', async () => {
  renderList();

  expect(await screen.findByRole('heading', { level: 1, name: 'Titles' })).toBeVisible();
  const cards = await shownCardTexts(SECTION);

  expect(cards).toHaveLength(Number(MEDIA_PAGE_SIZE));
  expect(cards[0]).toContain('Abbey Road');
  expect(cards[1]).toContain('Alien');
  expect(cards[1]).toContain('1979 · 4K');
});

it('opens the catalogue from the section home', async () => {
  renderList(sectionRoutesPaths(SECTION).HOME);

  expect(await screen.findByRole('heading', { level: 1, name: 'Titles' })).toBeVisible();
});

it('narrows to one type with its filter in the filters panel', async () => {
  renderList();
  const games = mockStore.mediaTitles.filter((title) => title.type === MediaTypeUtil.GAME);

  await filterCatalogueBy(SECTION, 'Media type', 'Game');

  await waitFor(async () => expectCardsOf(await shownCardTexts(SECTION), namesOf(games)));
});

it('narrows to one format with its filter in the filters panel', async () => {
  renderList();
  const vinyls = mockStore.mediaTitles.filter((title) => title.format === MediaFormatUtil.VINYL);

  await filterCatalogueBy(SECTION, 'Format', 'Vinyl');

  await waitFor(async () => expectCardsOf(await shownCardTexts(SECTION), namesOf(vinyls)));
});

it('narrows to one platform with its filter', async () => {
  renderList();

  await filterCatalogueBy(SECTION, 'Platform', 'Switch');

  await waitFor(async () => expectCardsOf(await shownCardTexts(SECTION), namesOf(titlesOn('Switch'))));
});

it('sorts by year, newest first', async () => {
  renderList(catalogueUrl(SECTION, sortParams(MediaApiSortingFields.YEAR, SortingDirectionUtil.DESC)));

  expect((await shownCardTexts(SECTION))[0]).toContain('2024');
});

it('sorts by year, newest first, the titles with no year last', async () => {
  renderLastPageByYear(SortingDirectionUtil.DESC);

  expectLastCardsOf(await shownCardTexts(SECTION), titlesWithNoYear());
});

it('sorts by year, oldest first', async () => {
  renderList(catalogueUrl(SECTION, sortParams(MediaApiSortingFields.YEAR, SortingDirectionUtil.ASC)));

  expect((await shownCardTexts(SECTION))[0]).toContain('Kind of Blue');
});

it('sorts by year, oldest first, the titles with no year still last', async () => {
  renderLastPageByYear(SortingDirectionUtil.ASC);

  expectLastCardsOf(await shownCardTexts(SECTION), titlesWithNoYear());
});

it('searches by platform', async () => {
  renderList(catalogueUrl(SECTION, { [MediaApiSearchFields.QUERY]: 'switch' }));

  expectCardsOf(await shownCardTexts(SECTION), namesOf(titlesOn('Switch')));
});

it('says so and offers to clear the filters when nothing matches', async () => {
  renderList(catalogueUrl(SECTION, { [MediaApiSearchFields.QUERY]: 'nothing-like-this' }));

  expect(await screen.findByText('No title matches')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(await shownCardTexts(SECTION)).toHaveLength(Number(MEDIA_PAGE_SIZE));
});
