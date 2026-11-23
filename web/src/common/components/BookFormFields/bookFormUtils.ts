import { object, string, type InferType } from 'yup';
import type { BookApiModel, NamedApiModel } from '@app-types/models';
import { BookFormatUtil } from '@app-types/utility';
import type { CreateBook } from '@services/bookService/bookService.type';
import {
  BOOK_VOLUME_MESSAGE,
  bookNameSchema,
  ISBN_MESSAGE,
  isIsbnOrEmpty,
  isVolumeNumberOrEmpty,
  normalizeIsbn,
} from '@utils/bookUtils';
import { fixedOrNull } from '@utils/fixedSetUtils';

const NONE = '';

// The picks are select values: the id (or the format) as a string, '' for none. ISBN and volume are typed text.
export const bookFormSchema = object({
  name: bookNameSchema,
  categoryId: string().defined(),
  authorId: string().defined(),
  seriesId: string().defined(),
  isbn: string().defined().test('isbn', ISBN_MESSAGE, isIsbnOrEmpty),
  format: string().defined(),
  volumeNumber: string().defined().test('volume-number', BOOK_VOLUME_MESSAGE, isVolumeNumberOrEmpty),
});

export type BookFormValues = InferType<typeof bookFormSchema>;

// What the form's dropdowns offer: the Books section's managed lists.
export type BookFormOptions = {
  categories: NamedApiModel[];
  authors: NamedApiModel[];
  series: NamedApiModel[];
};

function idOrNull(value: string): number | null {
  return value === NONE ? null : Number(value);
}

function idValue(row: NamedApiModel | null): string {
  return row ? String(row.id) : NONE;
}

// Empty for Add, the book's own values for Edit.
export function getInitialBookValues(book: BookApiModel | null): BookFormValues {
  return {
    name: book?.name ?? '',
    categoryId: idValue(book?.category ?? null),
    authorId: idValue(book?.author ?? null),
    seriesId: idValue(book?.series ?? null),
    isbn: book?.isbn ?? NONE,
    format: book?.format ?? NONE,
    volumeNumber: book?.volumeNumber ? String(book.volumeNumber) : NONE,
  };
}

export function toBookPayload(values: BookFormValues): CreateBook {
  const isbn = normalizeIsbn(values.isbn);
  const volumeNumber = values.volumeNumber.trim();

  return {
    name: values.name.trim(),
    categoryId: idOrNull(values.categoryId),
    authorId: idOrNull(values.authorId),
    seriesId: idOrNull(values.seriesId),
    isbn: isbn === NONE ? null : isbn,
    format: fixedOrNull(values.format, BookFormatUtil),
    volumeNumber: volumeNumber === NONE ? null : Number(volumeNumber),
  };
}
