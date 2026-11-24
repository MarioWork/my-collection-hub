import { screen, userEvent, waitFor } from '@test-utils';
import { SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { StatueApiSearchFields, StatueApiSortingFields } from '@services/statueService/statueService';
import { STATUE_PAGE_SIZE } from '@utils/statueUtils';
import {
  listUrl,
  expectCardsInOrder,
  expectCardsOf,
  filterListBy,
  namesOf,
  renderSectionPage,
  rowNamed,
  shownCardTexts,
  sortParams,
} from '@test-utils/sectionPage';

const SECTION = SectionUtil.STATUES;

const renderList = (path: string = listUrl(SECTION)) => renderSectionPage(path);

function statuesMadeBy(maker: string) {
  const makerId = rowNamed(mockStore.makers, maker).id;

  return mockStore.statues.filter((statue) => statue.makerId === makerId);
}

function statuesInScale(scale: string) {
  const scaleId = rowNamed(mockStore.scales, scale).id;

  return mockStore.statues.filter((statue) => statue.scaleId === scaleId);
}

it('lists the first page of seeded statues by name, each with its maker and scale', async () => {
  renderList();

  expect(await screen.findByRole('heading', { level: 1, name: 'Statues' })).toBeVisible();
  const cards = await shownCardTexts(SECTION);

  expect(cards).toHaveLength(Number(STATUE_PAGE_SIZE));
  expect(cards[0]).toContain('Ahsoka Tano ARTFX');
  expect(cards.find((card) => card.includes('Iron Man Mark III'))).toContain('Sideshow · 1:4');
});

it('narrows to one maker with its filter in the filters panel', async () => {
  renderList();

  await filterListBy(SECTION, 'Maker', 'Iron Studios');

  await waitFor(() => expectCardsOf(SECTION, namesOf(statuesMadeBy('Iron Studios'))));
});

it('narrows to one scale with its filter in the filters panel', async () => {
  renderList();

  await filterListBy(SECTION, 'Scale', '1:4');

  await waitFor(() => expectCardsOf(SECTION, namesOf(statuesInScale('1:4'))));
});

it('searches by scale and sorts by date added', async () => {
  renderList(
    listUrl(SECTION, {
      [StatueApiSearchFields.QUERY]: '1:3',
      ...sortParams(StatueApiSortingFields.CREATION_DATE, SortingDirectionUtil.DESC),
    }),
  );

  await expectCardsInOrder(SECTION, ['Xenomorph', 'Batman Arkham Knight', 'Superman Man of Steel']);
});

it('says so and offers to clear the filters when nothing matches', async () => {
  renderList(listUrl(SECTION, { [StatueApiSearchFields.QUERY]: 'nothing-like-this' }));

  expect(await screen.findByText('No statue matches')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(await shownCardTexts(SECTION)).toHaveLength(Number(STATUE_PAGE_SIZE));
});

it('goes back to sorting by name when Clear filters takes away a best-match search', async () => {
  renderList(
    listUrl(SECTION, {
      [StatueApiSearchFields.QUERY]: 'nothing-like-this',
      ...sortParams(StatueApiSortingFields.RELEVANCE, SortingDirectionUtil.ASC),
    }),
  );

  await userEvent.click(await screen.findByRole('button', { name: 'Clear filters' }));

  await waitFor(() => expect(screen.getByRole('combobox', { name: 'Sort by' })).toHaveTextContent('Name'));
});
