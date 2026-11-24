import { screen, userEvent, waitFor, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { renderEntryDetail, rowNamed } from '@test-utils/sectionPage';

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
  expect(rowNamed(mockStore.statues, 'Groot')).toMatchObject({ scaleId: null });
  expect(await screen.findByText('Sideshow')).toBeVisible();
});

it('adds the statue to its Wishlist with the heart toggle', async () => {
  renderDetail('Groot');

  await userEvent.click(await screen.findByRole('button', { name: 'Wishlist' }));

  const collections = screen.getByRole('region', { name: 'Collections' });

  expect(await within(collections).findByText('Wishlist')).toBeVisible();
});

it('asks to delete the statue when its last copy is untoggled, and keeps it on Cancel', async () => {
  renderDetail('Iron Man Mark III');

  await userEvent.click(await screen.findByRole('button', { name: 'Owned', pressed: true }));

  const dialog = await screen.findByRole('alertdialog', { name: 'This is the last copy of Iron Man Mark III' });

  expect(dialog).toHaveTextContent('Delete Iron Man Mark III and its images?');

  await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));

  expect(screen.getByRole('button', { name: 'Owned', pressed: true })).toBeVisible();
  expect(mockStore.statues.some((statue) => statue.name === 'Iron Man Mark III')).toBe(true);
});

it('deletes the statue from the last-copy question, then goes back to the list', async () => {
  renderDetail('Iron Man Mark III');

  await userEvent.click(await screen.findByRole('button', { name: 'Actions for Owned' }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Remove from Owned' }));

  const dialog = await screen.findByRole('alertdialog', { name: 'This is the last copy of Iron Man Mark III' });

  await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Statues' })).toBeVisible();
  expect(mockStore.statues.some((statue) => statue.name === 'Iron Man Mark III')).toBe(false);
});

it('deletes a statue, out of its collections too, then goes back to the list', async () => {
  renderDetail('Iron Man Mark III');

  await userEvent.click(await screen.findByRole('button', { name: 'Delete Iron Man Mark III' }));

  const dialog = await screen.findByRole('alertdialog', { name: 'Delete Iron Man Mark III?' });

  await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Statues' })).toBeVisible();
  expect(mockStore.statues.some((statue) => statue.name === 'Iron Man Mark III')).toBe(false);
});
