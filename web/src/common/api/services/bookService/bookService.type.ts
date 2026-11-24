import { object, type InferType } from 'yup';
import { bookFormatSchema, bookIsbnSchema, bookVolumeNumberSchema } from '@utils/bookUtils';
import { entryNameSchema, newEntryCollectionIdsSchema, optionalIdSchema } from '@utils/entryUtils';

// The book's own fields: what its form sends, and what a patch may change. Only the name is required; the others
// are null when left empty (a patch clears them with null).
export const BookFieldsSchema = object({
  name: entryNameSchema,
  categoryId: optionalIdSchema,
  authorId: optionalIdSchema,
  seriesId: optionalIdSchema,
  isbn: bookIsbnSchema,
  format: bookFormatSchema,
  volumeNumber: bookVolumeNumberSchema,
});

// A new book also names the collections its first copies go in (at least one), saved with it in one go.
export const CreateBookSchema = BookFieldsSchema.shape({
  collectionIds: newEntryCollectionIdsSchema,
});

export const UpdateBookSchema = BookFieldsSchema.partial();

export type BookFields = InferType<typeof BookFieldsSchema>;
export type CreateBook = InferType<typeof CreateBookSchema>;
export type UpdateBook = InferType<typeof UpdateBookSchema>;

export type DeleteBookOptions = {
  // Removes the book from every collection first; without it a book in a collection answers 409.
  force?: boolean;
};
