import addBookHandler from './addBook.mock.handler';
import deleteBookHandler from './deleteBook.mock.handler';
import getBookHandler from './getBook.mock.handler';
import listBooksHandler from './listBooks.mock.handler';
import updateBookHandler from './updateBook.mock.handler';

export const bookMockHandlers = (baseUrl: string) => [
  ...listBooksHandler(baseUrl),
  ...getBookHandler(baseUrl),
  ...addBookHandler(baseUrl),
  ...updateBookHandler(baseUrl),
  ...deleteBookHandler(baseUrl),
];
