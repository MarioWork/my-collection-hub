import { screen, userEvent, within } from '@test-utils';
import { BookFormatUtil, SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { mockStore } from '@mocks/mockStore';
import { renderSectionPage } from '@test-utils/sectionPage';
import { BOOK_VOLUME_MESSAGE } from '@utils/bookUtils';

const BOOKS_PATHS = sectionRoutesPaths(SectionUtil.BOOKS);

const renderAdd = () => renderSectionPage(BOOKS_PATHS.ADD);

it('adds a book with its author, series, volume, format and ISBN, files it in Owned and opens its page', async () => {
  renderAdd();

  await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'The Light Fantastic');
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Author' }), 'Terry Pratchett');
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Series' }), 'Discworld');
  await userEvent.type(screen.getByRole('textbox', { name: 'Volume' }), '2');
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Book format' }), 'Paperback');
  await userEvent.type(screen.getByRole('textbox', { name: 'ISBN' }), '978-0-552-12848-3');

  expect(screen.getByRole('checkbox', { name: 'Owned' })).toBeChecked();

  await userEvent.click(screen.getByRole('button', { name: 'Save book' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'The Light Fantastic' })).toBeVisible();
  const created = mockStore.books.find((book) => book.name === 'The Light Fantastic');

  expect(created).toMatchObject({
    categoryId: null,
    isbn: '9780552128483',
    format: BookFormatUtil.PAPERBACK,
    volumeNumber: 2,
  });
  expect(mockStore.items.some((item) => item.entryId === created?.id)).toBe(true);
  expect(screen.getByText('Discworld, vol. 2')).toBeVisible();
  expect(within(screen.getByRole('region', { name: 'Collections' })).getByText('Owned')).toBeVisible();
});

it('needs only a name, and says so when it is missing', async () => {
  renderAdd();

  await userEvent.click(await screen.findByRole('button', { name: 'Save book' }));

  expect(await screen.findByText('Name is required')).toBeVisible();
  expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('aria-invalid', 'true');
});

it('refuses a volume number below 1, at its field', async () => {
  renderAdd();

  await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Mort');
  await userEvent.type(screen.getByRole('textbox', { name: 'Volume' }), '0');
  await userEvent.click(screen.getByRole('button', { name: 'Save book' }));

  expect(await screen.findByText(BOOK_VOLUME_MESSAGE)).toBeVisible();
  expect(screen.getByRole('textbox', { name: 'Volume' })).toHaveAttribute('aria-invalid', 'true');
});

it('refuses an ISBN that is not 10 or 13 digits, at its field', async () => {
  renderAdd();

  await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Mort');
  await userEvent.type(screen.getByRole('textbox', { name: 'ISBN' }), '12345');
  await userEvent.click(screen.getByRole('button', { name: 'Save book' }));

  expect(await screen.findByText(/An ISBN is 10 or 13 digits/)).toBeVisible();
  expect(screen.getByRole('textbox', { name: 'ISBN' })).toHaveAttribute('aria-invalid', 'true');
});

it('says another book has the ISBN, and links to it', async () => {
  renderAdd();

  await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Another copy');
  await userEvent.type(screen.getByRole('textbox', { name: 'ISBN' }), '9780552124751');
  await userEvent.click(screen.getByRole('button', { name: 'Save book' }));

  expect(await screen.findByText(/Another book already has the ISBN 9780552124751/)).toBeVisible();
  expect(screen.getByRole('link', { name: 'Open it' })).toBeVisible();
});

it('saves nothing, and says why under the boxes, when no collection is ticked', async () => {
  renderAdd();

  await userEvent.type(await screen.findByRole('textbox', { name: 'Name' }), 'Never saved');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Owned' }));
  await userEvent.click(screen.getByRole('button', { name: 'Save book' }));

  expect(await screen.findByText('Pick at least one collection')).toBeVisible();
  expect(screen.getByRole('checkbox', { name: 'Wishlist' })).toHaveAttribute('aria-invalid', 'true');
  expect(mockStore.books.some((row) => row.name === 'Never saved')).toBe(false);
});
