import { expect, test } from '../fixtures/app.fixture';
import { SectionUtil } from '@app-types/utility';
import { ConfigurationsPage } from '../pages/ConfigurationsPage.page';
import { SectionPage } from '../pages/SectionPage.page';

// How many entries the mock seed holds in the section.
const SEED_BOOK_COUNT = 3;

test('adds a book with its author, series and ISBN, then edits it', async ({ page }) => {
  const books = new SectionPage(page, SectionUtil.BOOKS);

  await books.gotoAdd();
  await books.add('The Light Fantastic', {
    picks: { Author: 'Terry Pratchett', Series: 'Discworld', 'Book format': 'Paperback' },
    texts: { Volume: '2', ISBN: '978-0-552-12848-3' },
  });

  await expect(books.heading).toHaveText('The Light Fantastic');
  await expect(books.summary('The Light Fantastic')).toContainText('Terry Pratchett');
  await expect(books.summary('The Light Fantastic')).toContainText('Discworld, vol. 2');
  await expect(books.summary('The Light Fantastic')).toContainText('9780552128483');

  await books.edit('The Light Fantastic', { picks: { Category: 'Fantasy', 'Book format': 'Hardcover' } });

  await expect(books.summary('The Light Fantastic')).toContainText('Fantasy');
  await expect(books.summary('The Light Fantastic')).toContainText('Hardcover');
});

test('filters the catalogue by format and opens a book', async ({ page }) => {
  const books = new SectionPage(page, SectionUtil.BOOKS);

  await books.gotoCatalogue();
  await expect(books.grid.getByRole('link')).toHaveCount(SEED_BOOK_COUNT);

  await books.filterBy('Book format', 'Manga');

  await expect(books.grid.getByRole('link')).toHaveCount(1);
  await books.openEntry('Romance Dawn');
  await expect(books.heading).toHaveText('Romance Dawn');
});

// Refusing to delete a value in use is covered in Configurations.test.tsx.
test('the Books Configurations page adds and renames an author', async ({ page }) => {
  const configurations = new ConfigurationsPage(page);

  await configurations.goto(SectionUtil.BOOKS);
  await expect(configurations.authors).toContainText('Terry Pratchett');
  await expect(configurations.series).toContainText('Discworld');
  await expect(configurations.authors.getByRole('button', { name: /Delete Terry Pratchett/ })).toHaveAttribute(
    'aria-disabled',
    'true',
  );

  await configurations.addAuthor('Neil Gaimen');
  await expect(configurations.authors).toContainText('Neil Gaimen');
  await configurations.renameValue(configurations.authors, 'Neil Gaimen', 'Neil Gaiman');
  await expect(configurations.authors).toContainText('Neil Gaiman');
});
