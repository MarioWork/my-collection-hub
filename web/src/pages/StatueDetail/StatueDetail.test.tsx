import { screen, userEvent, waitFor, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { renderEntryDetail, seedRow } from '@pages/sectionPageTestUtils';

const SECTION = SectionUtil.STATUES;

const renderDetail = (name: string) => renderEntryDetail(SECTION, name);

it('shows the statue’s facts and the collections it is in', async () => {
  renderDetail('Iron Man Mark III');

  expect(await screen.findByRole('heading', { level: 1, name: 'Iron Man Mark III' })).toBeVisible();
  expect(screen.getByText('Sideshow')).toBeVisible();
  expect(screen.getByText('1:4')).toBeVisible();
  expect(within(screen.getByRole('region', { name: 'Collections' })).getByText('Owned')).toBeVisible();
});

it('edits the maker and clears the scale', async () => {
  renderDetail('Groot');

  await userEvent.click(await screen.findByRole('link', { name: 'Edit Groot' }));

  const dialog = await screen.findByRole('dialog', { name: 'Edit Groot' });

  await userEvent.selectOptions(within(dialog).getByRole('combobox', { name: 'Maker' }), 'Sideshow');
  await userEvent.selectOptions(within(dialog).getByRole('combobox', { name: 'Scale' }), 'No scale');
  await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Edit Groot' })).not.toBeInTheDocument());
  expect(seedRow(mockStore.statues, 'Groot')).toMatchObject({ scaleId: null });
  expect(await screen.findByText('Sideshow')).toBeVisible();
});

it('adds the statue to its Wishlist with the heart toggle', async () => {
  renderDetail('Groot');

  await userEvent.click(await screen.findByRole('button', { name: 'Wishlist' }));

  const collections = screen.getByRole('region', { name: 'Collections' });

  expect(await within(collections).findByText('Wishlist')).toBeVisible();
});

it('deletes a statue in a collection only once the box is ticked, then goes back to the list', async () => {
  renderDetail('Iron Man Mark III');

  await userEvent.click(await screen.findByRole('button', { name: 'Delete Iron Man Mark III' }));

  const dialog = await screen.findByRole('alertdialog', { name: 'Delete Iron Man Mark III?' });

  await userEvent.click(within(dialog).getByRole('checkbox', { name: /Also remove it from Owned/ }));
  await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Statues' })).toBeVisible();
  expect(mockStore.statues.some((statue) => statue.name === 'Iron Man Mark III')).toBe(false);
});
