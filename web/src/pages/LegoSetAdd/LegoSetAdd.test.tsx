import { screen, userEvent, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { mockStore } from '@mocks/mockStore';
import { renderSectionPage, seedEntryId } from '@test-utils/sectionPage';

const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);

const renderAdd = () => renderSectionPage(LEGO_PATHS.ADD);

it('adds a set with its theme, set number, pieces and year, files it in Owned and opens its page', async () => {
  renderAdd();

  await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Rivendell');
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Theme' }), 'Icons');
  await userEvent.type(screen.getByRole('textbox', { name: 'Set number' }), '10316');
  await userEvent.type(screen.getByRole('textbox', { name: 'Pieces' }), '6167');
  await userEvent.type(screen.getByRole('textbox', { name: 'Year' }), '2023');

  expect(screen.getByRole('checkbox', { name: 'Owned' })).toBeChecked();

  await userEvent.click(screen.getByRole('button', { name: 'Save set' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Rivendell' })).toBeVisible();
  const created = mockStore.legoSets.find((legoSet) => legoSet.name === 'Rivendell');

  expect(created).toMatchObject({ setNumber: '10316', pieceCount: 6167, year: 2023 });
  expect(mockStore.items.some((item) => item.entryId === created?.id)).toBe(true);
  expect(screen.getByText('6,167 pieces')).toBeVisible();
  expect(within(screen.getByRole('region', { name: 'Collections' })).getByText('Owned')).toBeVisible();
});

it('needs only a name, and says so when it is missing', async () => {
  renderAdd();

  await userEvent.click(await screen.findByRole('button', { name: 'Save set' }));

  expect(await screen.findByText('Name is required')).toBeVisible();
  expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('aria-invalid', 'true');
});

it('refuses a year that is not a sensible one, under its field', async () => {
  renderAdd();

  await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Old one');
  await userEvent.type(screen.getByRole('textbox', { name: 'Year' }), '1800');
  await userEvent.click(screen.getByRole('button', { name: 'Save set' }));

  expect(await screen.findByText('Year must be a whole number from 1949 to 2100')).toBeVisible();
  expect(screen.getByRole('textbox', { name: 'Year' })).toHaveAttribute('aria-invalid', 'true');
});

it('saves nothing, and says why under the boxes, when no collection is ticked', async () => {
  renderAdd();

  await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Never saved');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Owned' }));
  await userEvent.click(screen.getByRole('button', { name: 'Save set' }));

  expect(await screen.findByText('Pick at least one collection')).toBeVisible();
  expect(screen.getByRole('checkbox', { name: 'Wishlist' })).toHaveAttribute('aria-invalid', 'true');
  expect(mockStore.legoSets.some((row) => row.name === 'Never saved')).toBe(false);
});

it('says which set already has the set number, with a link to it, and saves nothing', async () => {
  renderAdd();

  await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Falcon again');
  await userEvent.type(screen.getByRole('textbox', { name: 'Set number' }), '75192');
  await userEvent.click(screen.getByRole('button', { name: 'Save set' }));

  expect(await screen.findByText(/Another set already has the set number 75192/)).toBeVisible();
  expect(screen.getByRole('link', { name: 'Open it' })).toHaveAttribute(
    'href',
    LEGO_PATHS.entries.detail(seedEntryId(SectionUtil.LEGO, 'Millennium Falcon')),
  );
  expect(mockStore.legoSets.some((legoSet) => legoSet.name === 'Falcon again')).toBe(false);
});
