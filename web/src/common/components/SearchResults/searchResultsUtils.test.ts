import { SectionUtil } from '@app-types/utility';
import { categoryPath, collectionPath, seriesPath, tagPath } from './searchResultsUtils';

it('links each hit to its own section’s page', () => {
  const booksHit = { id: 3, section: SectionUtil.BOOKS, name: 'Owned' };

  expect(collectionPath(booksHit)).toBe('/books/collections/3');
  expect(tagPath(booksHit)).toBe('/books/items?tagId=3');
  expect(categoryPath(booksHit)).toBe('/books/catalogue?categoryId=3');
  expect(seriesPath({ ...booksHit, section: SectionUtil.FUNKO })).toBe('/funko/catalogue?seriesId=3');
});
