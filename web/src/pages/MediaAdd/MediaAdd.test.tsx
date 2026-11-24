import { screen, userEvent, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { mockStore } from '@mocks/mockStore';
import { renderSectionPage } from '@test-utils/sectionPage';

const MEDIA_PATHS = sectionRoutesPaths(SectionUtil.MEDIA);

const renderAdd = () => renderSectionPage(MEDIA_PATHS.ADD);

it('adds a game with its type, format, platform and year, files it in Owned and opens its page', async () => {
  renderAdd();

  await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Astro Bot');
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Media type' }), 'Game');
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Format' }), 'Game disc');
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Platform' }), 'PlayStation 5');
  await userEvent.type(screen.getByRole('textbox', { name: 'Year' }), '2024');

  expect(screen.getByRole('checkbox', { name: 'Owned' })).toBeChecked();

  await userEvent.click(screen.getByRole('button', { name: 'Save title' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Astro Bot' })).toBeVisible();
  const created = mockStore.mediaTitles.find((title) => title.name === 'Astro Bot');

  expect(created).toMatchObject({ categoryId: null, type: 'GAME', format: 'GAME_DISC', year: 2024 });
  expect(mockStore.items.some((item) => item.entryId === created?.id)).toBe(true);
  expect(screen.getByText('PlayStation 5')).toBeVisible();
  expect(within(screen.getByRole('region', { name: 'Collections' })).getByText('Owned')).toBeVisible();
});

it('needs only a name, and says so when it is missing', async () => {
  renderAdd();

  await userEvent.click(await screen.findByRole('button', { name: 'Save title' }));

  expect(await screen.findByText('Name is required')).toBeVisible();
  expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('aria-invalid', 'true');
});

it('refuses a year out of range under its field', async () => {
  renderAdd();

  await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Metropolis');
  await userEvent.type(screen.getByRole('textbox', { name: 'Year' }), '1500');
  await userEvent.click(screen.getByRole('button', { name: 'Save title' }));

  expect(await screen.findByText('Year must be between 1870 and 2100')).toBeVisible();
  expect(screen.getByRole('textbox', { name: 'Year' })).toHaveAttribute('aria-invalid', 'true');
});

it('saves nothing, and says why under the boxes, when no collection is ticked', async () => {
  renderAdd();

  await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Never saved');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Owned' }));
  await userEvent.click(screen.getByRole('button', { name: 'Save title' }));

  expect(await screen.findByText('Pick at least one collection')).toBeVisible();
  expect(screen.getByRole('checkbox', { name: 'Wishlist' })).toHaveAttribute('aria-invalid', 'true');
  expect(mockStore.mediaTitles.some((row) => row.name === 'Never saved')).toBe(false);
});
