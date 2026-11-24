import { screen, userEvent, waitFor } from '@test-utils';
import { SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { LegoSetApiSearchFields, LegoSetApiSortingFields } from '@services/legoSetService/legoSetService';
import { LEGO_SET_PAGE_SIZE } from '@utils/legoSetUtils';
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

const SECTION = SectionUtil.LEGO;

const renderList = (path: string = listUrl(SECTION)) => renderSectionPage(path);

function setsInTheme(theme: string) {
  const themeId = rowNamed(mockStore.categories, theme).id;

  return mockStore.legoSets.filter((legoSet) => legoSet.categoryId === themeId);
}

// A sort's last page: the sets with no value come last whichever way it goes.
function renderLastPageSortedBy(field: string, direction: SortingDirectionUtil) {
  renderList(
    listUrl(SECTION, {
      ...sortParams(field, direction),
      ...lastPageParams(mockStore.legoSets.length, LEGO_SET_PAGE_SIZE),
    }),
  );
}

const setsWithNoSetNumber = () => namesOf(mockStore.legoSets.filter((legoSet) => legoSet.setNumber === null));
const setsWithNoYear = () => namesOf(mockStore.legoSets.filter((legoSet) => legoSet.year === null));
const setsWithNoTheme = () => namesOf(mockStore.legoSets.filter((legoSet) => legoSet.categoryId === null));

const setsWithNoImage = () =>
  mockStore.legoSets.filter((legoSet) => !mockStore.images.some((image) => image.entryId === legoSet.id));

const setsWithNoTag = () =>
  mockStore.legoSets.filter(
    (legoSet) => !mockStore.items.some((item) => item.entryId === legoSet.id && item.tagIds.length > 0),
  );

it('lists the first page of seeded sets by name, each with its set number and year', async () => {
  renderList();

  expect(await screen.findByRole('heading', { level: 1, name: 'Sets' })).toBeVisible();
  const cards = await shownCardTexts(SECTION);

  expect(cards).toHaveLength(Number(LEGO_SET_PAGE_SIZE));
  expect(cards[0]).toContain('AT-AT');
  expect(cards.find((card) => card.includes('Millennium Falcon'))).toContain('75192 · 2017');
});

it('narrows to one theme with its filter in the filters panel', async () => {
  renderList();

  await filterListBy(SECTION, 'Theme', 'Icons');

  await waitFor(() => expectCardsOf(SECTION, namesOf(setsInTheme('Icons'))));
});

it('narrows to the sets still missing an image with the Images filter', async () => {
  renderList();

  await filterListBy(SECTION, 'Images', 'No images');

  await waitFor(() => expectCardsOf(SECTION, namesOf(setsWithNoImage())));
});

it('counts the sets none of whose copies carries a tag with the Tag filter set to No tags', async () => {
  renderList();

  await filterListBy(SECTION, 'Tag', 'No tags');

  expect(await screen.findByText(`${setsWithNoTag().length} matching`)).toBeVisible();
});

it('sorts by theme, the sets with none last either way', async () => {
  renderLastPageSortedBy(LegoSetApiSortingFields.CATEGORY, SortingDirectionUtil.DESC);

  await expectLastCardsOf(SECTION, setsWithNoTheme());
});

it('sorts a search by best match, the exact name first', async () => {
  renderList(listUrl(SECTION, { [LegoSetApiSearchFields.QUERY]: 'millennium falcon' }));

  expect((await shownCardTexts(SECTION))[0]).toContain('Millennium Falcon');
  expect(screen.getByRole('combobox', { name: 'Sort by' })).toHaveTextContent('Best match');
});

it('searches by set number', async () => {
  renderList(listUrl(SECTION, { [LegoSetApiSearchFields.QUERY]: '10294' }));

  expect(await shownCardTexts(SECTION)).toEqual([expect.stringContaining('Titanic')]);
});

it('sorts by set number, highest first', async () => {
  renderList(listUrl(SECTION, sortParams(LegoSetApiSortingFields.SET_NUMBER, SortingDirectionUtil.DESC)));

  expect((await shownCardTexts(SECTION))[0]).toContain('Hogwarts Express');
});

it('sorts by set number, the sets with none last', async () => {
  renderLastPageSortedBy(LegoSetApiSortingFields.SET_NUMBER, SortingDirectionUtil.DESC);

  await expectLastCardsOf(SECTION, setsWithNoSetNumber());
});

it('sorts by year, oldest first', async () => {
  renderList(listUrl(SECTION, sortParams(LegoSetApiSortingFields.YEAR, SortingDirectionUtil.ASC)));

  const oldestYear = Math.min(...mockStore.legoSets.flatMap((legoSet) => legoSet.year ?? []));

  expect((await shownCardTexts(SECTION))[0]).toContain(`· ${oldestYear}`);
});

it('sorts by year, oldest first, the sets with none last', async () => {
  renderLastPageSortedBy(LegoSetApiSortingFields.YEAR, SortingDirectionUtil.ASC);

  await expectLastCardsOf(SECTION, setsWithNoYear());
});

it('sorts by year, newest first', async () => {
  renderList(listUrl(SECTION, sortParams(LegoSetApiSortingFields.YEAR, SortingDirectionUtil.DESC)));

  const newestYear = Math.max(...mockStore.legoSets.flatMap((legoSet) => legoSet.year ?? []));

  expect((await shownCardTexts(SECTION))[0]).toContain(`· ${newestYear}`);
});

it('sorts by year, newest first, the sets with none still last', async () => {
  renderLastPageSortedBy(LegoSetApiSortingFields.YEAR, SortingDirectionUtil.DESC);

  await expectLastCardsOf(SECTION, setsWithNoYear());
});

it('says so and offers to clear the filters when nothing matches', async () => {
  renderList(listUrl(SECTION, { [LegoSetApiSearchFields.QUERY]: 'nothing-like-this' }));

  expect(await screen.findByText('No set matches')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

  expect(await shownCardTexts(SECTION)).toHaveLength(Number(LEGO_SET_PAGE_SIZE));
});
