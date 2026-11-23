import { object, string, type InferType } from 'yup';
import type { BookApiModel, NamedApiModel } from '@app-types/models';
import { BookFormatUtil } from '@app-types/utility';
import type { CreateBook } from '@services/bookService/bookService.type';
import { BOOK_VOLUME_MESSAGE, ISBN_MESSAGE, isIsbnOrEmpty, normalizeIsbn } from '@utils/bookUtils';
import { entryNameSchema } from '@utils/entryUtils';
import { fixedOrNull } from '@utils/fixedSetUtils';
import { NONE, numberOrNull, numberText, optionalWholeNumberText, textOrNull } from '@utils/formValueUtils';

// The first volume of a series.
const VOLUME_NUMBER_MIN = 1;

// The picks are select values: the id (or the format) as a string, '' for none. ISBN and volume are typed text.
export const bookFormSchema = object({
  name: entryNameSchema,
  categoryId: string().defined(),
  authorId: string().defined(),
  seriesId: string().defined(),
  isbn: string().defined().test('isbn', ISBN_MESSAGE, isIsbnOrEmpty),
  format: string().defined(),
  volumeNumber: optionalWholeNumberText(BOOK_VOLUME_MESSAGE, VOLUME_NUMBER_MIN),
});

export type BookFormValues = InferType<typeof bookFormSchema>;

// What the form's dropdowns offer: the Books section's managed lists.
export type BookFormOptions = {
  categories: NamedApiModel[];
  authors: NamedApiModel[];
  series: NamedApiModel[];
};

// Empty for Add, the book's own values for Edit.
export function getInitialBookValues(book: BookApiModel | null): BookFormValues {
  return {
    name: book?.name ?? '',
    categoryId: numberText(book?.category?.id),
    authorId: numberText(book?.author?.id),
    seriesId: numberText(book?.series?.id),
    isbn: book?.isbn ?? NONE,
    format: book?.format ?? NONE,
    volumeNumber: numberText(book?.volumeNumber),
  };
}

export function toBookPayload(values: BookFormValues): CreateBook {
  return {
    name: values.name.trim(),
    categoryId: numberOrNull(values.categoryId),
    authorId: numberOrNull(values.authorId),
    seriesId: numberOrNull(values.seriesId),
    isbn: textOrNull(normalizeIsbn(values.isbn)),
    format: fixedOrNull(values.format, BookFormatUtil),
    volumeNumber: numberOrNull(values.volumeNumber),
  };
}
