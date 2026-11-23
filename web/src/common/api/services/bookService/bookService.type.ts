import { object, type InferType } from 'yup';
import {
  bookFormatSchema,
  bookIsbnSchema,
  bookNameSchema,
  bookOptionalIdSchema,
  bookVolumeNumberSchema,
} from '@utils/bookUtils';

// Only the name is required; the others are null when left empty (a patch clears them with null).
export const CreateBookSchema = object({
  name: bookNameSchema,
  categoryId: bookOptionalIdSchema,
  authorId: bookOptionalIdSchema,
  seriesId: bookOptionalIdSchema,
  isbn: bookIsbnSchema,
  format: bookFormatSchema,
  volumeNumber: bookVolumeNumberSchema,
});

export const UpdateBookSchema = CreateBookSchema.partial();

export type CreateBook = InferType<typeof CreateBookSchema>;
export type UpdateBook = InferType<typeof UpdateBookSchema>;

export type DeleteBookOptions = {
  // Removes the book from every collection first; without it a book in a collection answers 409.
  force?: boolean;
};
