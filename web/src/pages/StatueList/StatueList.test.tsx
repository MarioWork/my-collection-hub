import { screen, userEvent, waitFor } from '@test-utils';
import { SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { mockStore } from '@mocks/mockStore';
import { StatueApiSearchFields, StatueApiSortingFields } from '@services/statueService/statueService';
import { STATUE_PAGE_SIZE } from '@utils/statueUtils';
import {
  catalogueUrl,
  expectCardsInOrder,
  expectCardsOf,
  filterCatalogueBy,
  namesOf,
  renderSectionPage,
  rowNamed,
  shownCardTexts,
  sortParams,
} from '@test-utils/sectionPage';

const SECTION = SectionUtil.STATUES;

const renderList = (path: string = catalogueUrl(SECTION)) => renderSectionPage(path);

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

it('opens the catalogue from the section home', async () => {
  renderList(sectionRoutesPaths(SECTION).HOME);

  expect(await screen.findByRole('heading', { level: 1, name: 'Statues' })).toBeVisible();
});

it('narrows to one maker with its filter in the filters panel', async () => {
  renderList();

  await filterCatalogueBy(SECTION, 'Maker', 'Iron Studios');

  await waitFor(async () => expectCardsOf(await shownCardTexts(SECTION), namesOf(statuesMadeBy('Iron Studios'))));
});

it('narrows to one scale with its filter in the filters panel', async () => {
  renderList();

  await filterCatalogueBy(SECTION, 'Scale', '1:4');

  await waitFor(async () => expectCardsOf(await shownCardTexts(SECTION), namesOf(statuesInScale('1:4'))));
});

it('searches by scale and sorts by date added', async () => {
  renderList(
    catalogueUrl(SECTION, {
      [StatueApiSearchFields.QUERY]: '1:3',
      ...sortParams(StatueApiSortingFields.CREATION_DATE, SortingDirectionUtil.DESC),
    }),
  );
  const newestFirst = statuesInScale('1:3').toSorted((statue, other) =>
    other.createdAt.localeCompare(statue.createdAt),
  );

  expectCardsInOrder(await shownCardTexts(SECTION), namesOf(newestFirst));
});

it('says so and offers to clear the filters when nothing matches', async () => {
  renderList(catalogueUrl(SECTION, { [StatueApiSearchFields.QUERY]: 'nothing-like-this' }));

  expect(await screen.findByText('No statue matches')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(await shownCardTexts(SECTION)).toHaveLength(Number(STATUE_PAGE_SIZE));
});
