import { screen, userEvent, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { mockStore } from '@mocks/mockStore';
import { renderSectionPage, rowNamed } from '@test-utils/sectionPage';

const GAME_PATHS = sectionRoutesPaths(SectionUtil.GAMES);

const renderAdd = () => renderSectionPage(GAME_PATHS.ADD);

it('adds a game with its genre, platform, format and year, files it in Owned and opens its page', async () => {
  renderAdd();

  await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Ratchet & Clank');
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Genre' }), 'Platformer');
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Platform' }), 'PlayStation 5');
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Format' }), 'Disc');
  await userEvent.type(screen.getByRole('textbox', { name: 'Year' }), '2021');

  expect(screen.getByRole('checkbox', { name: 'Owned' })).toBeChecked();

  await userEvent.click(screen.getByRole('button', { name: 'Save game' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Ratchet & Clank' })).toBeVisible();
  const created = mockStore.games.find((game) => game.name === 'Ratchet & Clank');

  expect(created).toMatchObject({
    categoryId: rowNamed(mockStore.categories, 'Platformer').id,
    format: 'DISC',
    year: 2021,
  });
  expect(mockStore.items.some((item) => item.entryId === created?.id)).toBe(true);
  expect(screen.getByText('PlayStation 5')).toBeVisible();
  expect(within(screen.getByRole('region', { name: 'Collections' })).getByText('Owned')).toBeVisible();
});

it('needs only a name, and says so when it is missing', async () => {
  renderAdd();

  await userEvent.click(await screen.findByRole('button', { name: 'Save game' }));

  expect(await screen.findByText('Name is required')).toBeVisible();
  expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('aria-invalid', 'true');
});

it('refuses a year out of range under its field', async () => {
  renderAdd();

  await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Pong');
  await userEvent.type(screen.getByRole('textbox', { name: 'Year' }), '1500');
  await userEvent.click(screen.getByRole('button', { name: 'Save game' }));

  expect(await screen.findByText('Year must be between 1870 and 2100')).toBeVisible();
  expect(screen.getByRole('textbox', { name: 'Year' })).toHaveAttribute('aria-invalid', 'true');
});

it('saves nothing, and says why under the boxes, when no collection is ticked', async () => {
  renderAdd();

  await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Never saved');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Owned' }));
  await userEvent.click(screen.getByRole('button', { name: 'Save game' }));

  expect(await screen.findByText('Pick at least one collection')).toBeVisible();
  expect(screen.getByRole('checkbox', { name: 'Wishlist' })).toHaveAttribute('aria-invalid', 'true');
  expect(mockStore.games.some((row) => row.name === 'Never saved')).toBe(false);
});
