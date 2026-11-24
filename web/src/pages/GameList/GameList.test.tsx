import { screen, userEvent, waitFor } from '@test-utils';
import { GameFormatUtil, SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { GameApiSearchFields, GameApiSortingFields } from '@services/gameService/gameService';
import { GAME_PAGE_SIZE } from '@utils/gameUtils';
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

const SECTION = SectionUtil.GAMES;

const renderList = (path: string = listUrl(SECTION)) => renderSectionPage(path);

function gamesOn(platform: string) {
  const platformId = rowNamed(mockStore.platforms, platform).id;

  return mockStore.games.filter((game) => game.platformId === platformId);
}

const gamesWithNoYear = () => namesOf(mockStore.games.filter((game) => game.year === null));

// The year sort's last page: the games with no year come last whichever way it goes.
function renderLastPageByYear(direction: SortingDirectionUtil) {
  renderList(
    listUrl(SECTION, {
      ...sortParams(GameApiSortingFields.YEAR, direction),
      ...lastPageParams(mockStore.games.length, GAME_PAGE_SIZE),
    }),
  );
}

it('lists the first page of seeded games by name, each with its platform and year', async () => {
  renderList();

  expect(await screen.findByRole('heading', { level: 1, name: 'Games' })).toBeVisible();
  const cards = await shownCardTexts(SECTION);

  expect(cards).toHaveLength(Math.min(mockStore.games.length, Number(GAME_PAGE_SIZE)));
  expect(cards[0]).toContain('Astro Bot');
  expect(cards[1]).toContain("Baldur's Gate 3");
  expect(cards[1]).toContain('PC · 2023');
});

it('narrows to one genre with its filter in the filters panel', async () => {
  renderList();
  const genreId = rowNamed(mockStore.categories, 'Racing').id;
  const racing = mockStore.games.filter((game) => game.categoryId === genreId);

  expect(racing.length).toBeGreaterThan(0);

  await filterListBy(SECTION, 'Genre', 'Racing');

  await waitFor(() => expectCardsOf(SECTION, namesOf(racing)));
});

it('narrows to one format with its filter in the filters panel', async () => {
  renderList();
  const codes = mockStore.games.filter((game) => game.format === GameFormatUtil.DIGITAL_CODE);

  expect(codes.length).toBeGreaterThan(0);

  await filterListBy(SECTION, 'Format', 'Digital code');

  await waitFor(() => expectCardsOf(SECTION, namesOf(codes)));
});

it('narrows to one platform with its filter', async () => {
  renderList();

  await filterListBy(SECTION, 'Platform', 'Switch');

  await waitFor(() => expectCardsOf(SECTION, namesOf(gamesOn('Switch'))));
});

it('sorts by year, newest first', async () => {
  renderList(listUrl(SECTION, sortParams(GameApiSortingFields.YEAR, SortingDirectionUtil.DESC)));

  expect((await shownCardTexts(SECTION))[0]).toContain('2024');
});

it('sorts by year, newest first, the games with no year last', async () => {
  renderLastPageByYear(SortingDirectionUtil.DESC);

  await expectLastCardsOf(SECTION, gamesWithNoYear());
});

it('sorts by year, oldest first', async () => {
  renderList(listUrl(SECTION, sortParams(GameApiSortingFields.YEAR, SortingDirectionUtil.ASC)));

  expect((await shownCardTexts(SECTION))[0]).toContain('Tetris');
});

it('sorts by year, oldest first, the games with no year still last', async () => {
  renderLastPageByYear(SortingDirectionUtil.ASC);

  await expectLastCardsOf(SECTION, gamesWithNoYear());
});

it('searches by platform', async () => {
  renderList(listUrl(SECTION, { [GameApiSearchFields.QUERY]: 'switch' }));

  await expectCardsOf(SECTION, namesOf(gamesOn('Switch')));
});

it('says so and offers to clear the filters when nothing matches', async () => {
  renderList(listUrl(SECTION, { [GameApiSearchFields.QUERY]: 'nothing-like-this' }));

  expect(await screen.findByText('No game matches')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(await shownCardTexts(SECTION)).toHaveLength(Math.min(mockStore.games.length, Number(GAME_PAGE_SIZE)));
});
