import { screen, userEvent, waitFor } from '@test-utils';
import { SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { mockStore } from '@mocks/mockStore';
import { LegoSetApiSearchFields, LegoSetApiSortingFields } from '@services/legoSetService/legoSetService';
import { LEGO_SET_PAGE_SIZE } from '@utils/legoSetUtils';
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

const SECTION = SectionUtil.LEGO;

const renderList = (path: string = catalogueUrl(SECTION)) => renderSectionPage(path);

function setsInTheme(theme: string) {
  const themeId = rowNamed(mockStore.categories, theme).id;

  return mockStore.legoSets.filter((legoSet) => legoSet.categoryId === themeId);
}

// A sort's last page: the sets with no value come last whichever way it goes.
function renderLastPageSortedBy(field: string, direction: SortingDirectionUtil) {
  renderList(
    catalogueUrl(SECTION, {
      ...sortParams(field, direction),
      ...lastPageParams(mockStore.legoSets.length, LEGO_SET_PAGE_SIZE),
    }),
  );
}

const setsWithNoSetNumber = () => namesOf(mockStore.legoSets.filter((legoSet) => legoSet.setNumber === null));
const setsWithNoYear = () => namesOf(mockStore.legoSets.filter((legoSet) => legoSet.year === null));

it('lists the first page of seeded sets by name, each with its set number and year', async () => {
  renderList();

  expect(await screen.findByRole('heading', { level: 1, name: 'Sets' })).toBeVisible();
  const cards = await shownCardTexts(SECTION);

  expect(cards).toHaveLength(Number(LEGO_SET_PAGE_SIZE));
  expect(cards[0]).toContain('AT-AT');
  expect(cards.find((card) => card.includes('Millennium Falcon'))).toContain('75192 · 2017');
});

it('opens the catalogue from the section home', async () => {
  renderList(sectionRoutesPaths(SECTION).HOME);

  expect(await screen.findByRole('heading', { level: 1, name: 'Sets' })).toBeVisible();
});

it('narrows to one theme with its filter in the filters panel', async () => {
  renderList();

  await filterCatalogueBy(SECTION, 'Theme', 'Icons');

  await waitFor(async () => expectCardsOf(await shownCardTexts(SECTION), namesOf(setsInTheme('Icons'))));
});

it('searches by set number', async () => {
  renderList(catalogueUrl(SECTION, { [LegoSetApiSearchFields.QUERY]: '10294' }));

  expect(await shownCardTexts(SECTION)).toEqual([expect.stringContaining('Titanic')]);
});

it('sorts by set number, highest first', async () => {
  renderList(catalogueUrl(SECTION, sortParams(LegoSetApiSortingFields.SET_NUMBER, SortingDirectionUtil.DESC)));

  expect((await shownCardTexts(SECTION))[0]).toContain('Hogwarts Express');
});

it('sorts by set number, the sets with none last', async () => {
  renderLastPageSortedBy(LegoSetApiSortingFields.SET_NUMBER, SortingDirectionUtil.DESC);

  expectLastCardsOf(await shownCardTexts(SECTION), setsWithNoSetNumber());
});

it('sorts by year, oldest first', async () => {
  renderList(catalogueUrl(SECTION, sortParams(LegoSetApiSortingFields.YEAR, SortingDirectionUtil.ASC)));

  const oldestYear = Math.min(...mockStore.legoSets.flatMap((legoSet) => legoSet.year ?? []));

  expect((await shownCardTexts(SECTION))[0]).toContain(`· ${oldestYear}`);
});

it('sorts by year, oldest first, the sets with none last', async () => {
  renderLastPageSortedBy(LegoSetApiSortingFields.YEAR, SortingDirectionUtil.ASC);

  expectLastCardsOf(await shownCardTexts(SECTION), setsWithNoYear());
});

it('sorts by year, newest first', async () => {
  renderList(catalogueUrl(SECTION, sortParams(LegoSetApiSortingFields.YEAR, SortingDirectionUtil.DESC)));

  const newestYear = Math.max(...mockStore.legoSets.flatMap((legoSet) => legoSet.year ?? []));

  expect((await shownCardTexts(SECTION))[0]).toContain(`· ${newestYear}`);
});

it('sorts by year, newest first, the sets with none still last', async () => {
  renderLastPageSortedBy(LegoSetApiSortingFields.YEAR, SortingDirectionUtil.DESC);

  expectLastCardsOf(await shownCardTexts(SECTION), setsWithNoYear());
});

it('says so and offers to clear the filters when nothing matches', async () => {
  renderList(catalogueUrl(SECTION, { [LegoSetApiSearchFields.QUERY]: 'nothing-like-this' }));

  expect(await screen.findByText('No set matches')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(await shownCardTexts(SECTION)).toHaveLength(Number(LEGO_SET_PAGE_SIZE));
});
