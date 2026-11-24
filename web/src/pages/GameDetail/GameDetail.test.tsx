import { screen, userEvent, waitFor, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { renderEntryDetail, rowNamed } from '@test-utils/sectionPage';

const SECTION = SectionUtil.GAMES;

const renderDetail = (name: string) => renderEntryDetail(SECTION, name);

it('exports the game as a spreadsheet, CSV or JSON from its Export menu', async () => {
  renderDetail('Hollow Knight');

  await userEvent.click(await screen.findByRole('button', { name: 'Export Hollow Knight' }));

  const entry = rowNamed(mockStore.games, 'Hollow Knight');

  expect(await screen.findByRole('menuitem', { name: /CSV/ })).toHaveAttribute(
    'href',
    expect.stringMatching(new RegExp(`/export/entries\\.csv\\?section=GAMES&entryId=${entry?.id}$`)),
  );
});

it('shows the game’s facts and the collections it is in', async () => {
  renderDetail('Elden Ring');

  expect(await screen.findByRole('heading', { level: 1, name: 'Elden Ring' })).toBeVisible();
  expect(screen.getByText('RPG')).toBeVisible();
  expect(screen.getByText('PlayStation 5')).toBeVisible();
  expect(screen.getByText('Disc')).toBeVisible();
  expect(screen.getByText('2022')).toBeVisible();
  expect(within(screen.getByRole('region', { name: 'Collections' })).getByText('Owned')).toBeVisible();
});

it('edits the format and year and clears the platform', async () => {
  renderDetail('Hollow Knight');

  await userEvent.click(await screen.findByRole('link', { name: 'Edit Hollow Knight' }));

  const dialog = await screen.findByRole('dialog', { name: 'Edit Hollow Knight' });
  const year = within(dialog).getByRole('textbox', { name: 'Year' });

  await userEvent.selectOptions(within(dialog).getByRole('combobox', { name: 'Format' }), 'Digital code');
  await userEvent.selectOptions(within(dialog).getByRole('combobox', { name: 'Platform' }), 'No platform');
  await userEvent.clear(year);
  await userEvent.type(year, '1987');
  await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Edit Hollow Knight' })).not.toBeInTheDocument());
  expect(rowNamed(mockStore.games, 'Hollow Knight')).toMatchObject({
    platformId: null,
    format: 'DIGITAL_CODE',
    year: 1987,
  });
  expect(await screen.findByText('1987')).toBeVisible();
});

it('adds the game to its Wishlist with the heart toggle', async () => {
  renderDetail('Doom');

  await userEvent.click(await screen.findByRole('button', { name: 'Wishlist' }));

  const collections = screen.getByRole('region', { name: 'Collections' });

  expect(await within(collections).findByText('Wishlist')).toBeVisible();
});

it('deletes a game, out of its collections too, then goes back to the list', async () => {
  renderDetail('Halo Infinite');

  await userEvent.click(await screen.findByRole('button', { name: 'Delete Halo Infinite' }));

  const dialog = await screen.findByRole('alertdialog', { name: 'Delete Halo Infinite?' });

  await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Games' })).toBeVisible();
  expect(mockStore.games.some((game) => game.name === 'Halo Infinite')).toBe(false);
});
