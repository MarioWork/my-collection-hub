import { screen, userEvent, waitFor } from '@test-utils';
import { MediaFormatUtil, MediaTypeUtil, SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { MediaApiSearchFields, MediaApiSortingFields } from '@services/mediaService/mediaService';
import { MEDIA_PAGE_SIZE } from '@utils/mediaUtils';
import {
  listUrl,
  expectCardsOf,
  expectLastCardsOf,
  filterListBy,
  lastPageParams,
  namesOf,
  renderSectionPage,
  rowNamed,
  shownCardTexts,
  sortParams,
} from '@test-utils/sectionPage';

const SECTION = SectionUtil.MEDIA;

const renderList = (path: string = listUrl(SECTION)) => renderSectionPage(path);

function titlesIn(category: string) {
  const categoryId = rowNamed(mockStore.categories, category).id;

  return mockStore.mediaTitles.filter((title) => title.categoryId === categoryId);
}

const titlesWithNoYear = () => namesOf(mockStore.mediaTitles.filter((title) => title.year === null));

// The year sort's last page: the titles with no year come last whichever way it goes.
function renderLastPageByYear(direction: SortingDirectionUtil) {
  renderList(
    listUrl(SECTION, {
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

it('narrows to one type with its filter in the filters panel', async () => {
  renderList();
  const series = mockStore.mediaTitles.filter((title) => title.type === MediaTypeUtil.TV_SERIES);

  expect(series.length).toBeGreaterThan(0);

  await filterListBy(SECTION, 'Media type', 'TV series');

  await waitFor(() => expectCardsOf(SECTION, namesOf(series)));
});

it('narrows to one format with its filter in the filters panel', async () => {
  renderList();
  const vinyls = mockStore.mediaTitles.filter((title) => title.format === MediaFormatUtil.VINYL);

  expect(vinyls.length).toBeGreaterThan(0);

  await filterListBy(SECTION, 'Format', 'Vinyl');

  await waitFor(() => expectCardsOf(SECTION, namesOf(vinyls)));
});

it('sorts by year, newest first', async () => {
  renderList(listUrl(SECTION, sortParams(MediaApiSortingFields.YEAR, SortingDirectionUtil.DESC)));

  expect((await shownCardTexts(SECTION))[0]).toContain('2024');
});

it('sorts by year, newest first, the titles with no year last', async () => {
  renderLastPageByYear(SortingDirectionUtil.DESC);

  await expectLastCardsOf(SECTION, titlesWithNoYear());
});

it('sorts by year, oldest first', async () => {
  renderList(listUrl(SECTION, sortParams(MediaApiSortingFields.YEAR, SortingDirectionUtil.ASC)));

  expect((await shownCardTexts(SECTION))[0]).toContain('Kind of Blue');
});

it('sorts by year, oldest first, the titles with no year still last', async () => {
  renderLastPageByYear(SortingDirectionUtil.ASC);

  await expectLastCardsOf(SECTION, titlesWithNoYear());
});

it('searches by category', async () => {
  renderList(listUrl(SECTION, { [MediaApiSearchFields.QUERY]: 'rock' }));

  await expectCardsOf(SECTION, namesOf(titlesIn('Rock')));
});

it('says so and offers to clear the filters when nothing matches', async () => {
  renderList(listUrl(SECTION, { [MediaApiSearchFields.QUERY]: 'nothing-like-this' }));

  expect(await screen.findByText('No title matches')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(await shownCardTexts(SECTION)).toHaveLength(Number(MEDIA_PAGE_SIZE));
});
