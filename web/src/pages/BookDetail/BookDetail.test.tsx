import { screen, userEvent, waitFor, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { renderEntryDetail, seedRow } from '@pages/sectionPageTestUtils';

const SECTION = SectionUtil.BOOKS;

const renderDetail = (name: string) => renderEntryDetail(SECTION, name);

it('shows the book’s facts and the collections it is in', async () => {
  renderDetail('The Colour of Magic');

  expect(await screen.findByRole('heading', { level: 1, name: 'The Colour of Magic' })).toBeVisible();
  expect(screen.getByText('Terry Pratchett')).toBeVisible();
  expect(screen.getByText('Discworld, vol. 1')).toBeVisible();
  expect(screen.getByText('Paperback')).toBeVisible();
  expect(screen.getByText('9780552124751')).toBeVisible();
  expect(within(screen.getByRole('region', { name: 'Collections' })).getByText('Owned')).toBeVisible();
});

it('edits the author and clears the format', async () => {
  renderDetail('Dune');

  await userEvent.click(await screen.findByRole('link', { name: 'Edit Dune' }));

  const dialog = await screen.findByRole('dialog', { name: 'Edit Dune' });

  await userEvent.selectOptions(within(dialog).getByRole('combobox', { name: 'Author' }), 'Terry Pratchett');
  await userEvent.selectOptions(within(dialog).getByRole('combobox', { name: 'Book format' }), 'No book format');
  await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Edit Dune' })).not.toBeInTheDocument());
  expect(seedRow(mockStore.books, 'Dune')).toMatchObject({ format: null });
  expect(await screen.findByText('Terry Pratchett')).toBeVisible();
});

it('says another book has the ISBN when an edit takes one', async () => {
  renderDetail('Dune');

  await userEvent.click(await screen.findByRole('link', { name: 'Edit Dune' }));

  const dialog = await screen.findByRole('dialog', { name: 'Edit Dune' });

  await userEvent.type(within(dialog).getByRole('textbox', { name: 'ISBN' }), '9781569319017');
  await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

  expect(await within(dialog).findByText(/Another book already has the ISBN 9781569319017/)).toBeVisible();
});

it('adds the book to its Wishlist with the heart toggle', async () => {
  renderDetail('Dune');

  await userEvent.click(await screen.findByRole('button', { name: 'Wishlist' }));

  const collections = screen.getByRole('region', { name: 'Collections' });

  expect(await within(collections).findByText('Wishlist')).toBeVisible();
});

it('deletes a book in a collection only once the box is ticked, then goes back to the list', async () => {
  renderDetail('The Colour of Magic');

  await userEvent.click(await screen.findByRole('button', { name: 'Delete The Colour of Magic' }));

  const dialog = await screen.findByRole('alertdialog', { name: 'Delete The Colour of Magic?' });

  await userEvent.click(within(dialog).getByRole('checkbox', { name: /Also remove it from Owned/ }));
  await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Books' })).toBeVisible();
  expect(mockStore.books.some((book) => book.name === 'The Colour of Magic')).toBe(false);
});
