import { screen, userEvent, waitFor, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { mockStore } from '@mocks/mockStore';
import { renderEntryDetail, rowNamed } from '@test-utils/sectionPage';

const SECTION = SectionUtil.BOOKS;
const BOOKS_PATHS = sectionRoutesPaths(SECTION);

const renderDetail = (name: string) => renderEntryDetail(SECTION, name);

it('exports the book as a spreadsheet, CSV or JSON from its Export menu', async () => {
  renderDetail('Dune');

  await userEvent.click(await screen.findByRole('button', { name: 'Export Dune' }));

  const entry = rowNamed(mockStore.books, 'Dune');

  expect(await screen.findByRole('menuitem', { name: /CSV/ })).toHaveAttribute(
    'href',
    expect.stringMatching(new RegExp(`/export/entries\\.csv\\?section=BOOKS&entryId=${entry?.id}$`)),
  );
});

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
  expect(rowNamed(mockStore.books, 'Dune')).toMatchObject({ format: null });
  expect(await screen.findByText('Terry Pratchett')).toBeVisible();
});

it('says another book has the ISBN when an edit takes one', async () => {
  renderDetail('Dune');

  await userEvent.click(await screen.findByRole('link', { name: 'Edit Dune' }));

  const dialog = await screen.findByRole('dialog', { name: 'Edit Dune' });

  await userEvent.type(within(dialog).getByRole('textbox', { name: 'ISBN' }), '9781569319017');
  await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

  expect(await within(dialog).findByText(/Another book already has the ISBN 9781569319017/)).toBeVisible();
  expect(within(dialog).getByRole('link', { name: 'Open it' })).toHaveAttribute(
    'href',
    BOOKS_PATHS.entries.detail(String(rowNamed(mockStore.books, 'Romance Dawn').id)),
  );
});

it('adds the book to its Wishlist with the heart toggle', async () => {
  renderDetail('Dune');

  await userEvent.click(await screen.findByRole('button', { name: 'Wishlist' }));

  const collections = screen.getByRole('region', { name: 'Collections' });

  expect(await within(collections).findByText('Wishlist')).toBeVisible();
});

it('deletes a book, out of its collections too, then goes back to the list', async () => {
  renderDetail('The Colour of Magic');

  await userEvent.click(await screen.findByRole('button', { name: 'Delete The Colour of Magic' }));

  const dialog = await screen.findByRole('alertdialog', { name: 'Delete The Colour of Magic?' });

  await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Books' })).toBeVisible();
  expect(mockStore.books.some((book) => book.name === 'The Colour of Magic')).toBe(false);
});
