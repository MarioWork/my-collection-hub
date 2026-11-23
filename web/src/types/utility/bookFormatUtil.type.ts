// A book's binding or kind. Mirrors BOOK_FORMATS in api/src/modules/books/books.type.ts.
export const BookFormatUtil = {
  HARDCOVER: 'HARDCOVER',
  PAPERBACK: 'PAPERBACK',
  COMIC: 'COMIC',
  MANGA: 'MANGA',
} as const;
export type BookFormatUtil = (typeof BookFormatUtil)[keyof typeof BookFormatUtil];

export const BOOK_FORMAT_LABELS: Record<BookFormatUtil, string> = {
  HARDCOVER: 'Hardcover',
  PAPERBACK: 'Paperback',
  COMIC: 'Comic',
  MANGA: 'Manga',
};
