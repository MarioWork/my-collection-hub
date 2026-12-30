import type { ActionFunctionArgs } from 'react-router';
import type { BookApiModel } from '@app-types/models';
import type { JSONResponseUtil } from '@app-types/utility';
import bookService from '@services/bookService/bookService';
import { UpdateBookSchema, type UpdateBook } from '@services/bookService/bookService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { saveWithNewImages } from '@utils/entryRouteActions';
import { parseFormData } from '@utils/formDataUtils';

type EditBookFormData = { book: UpdateBook };

// PATCH /books/:bookId with the form's fields; null clears an optional one. Then its new images.
export const editBookAction = async ({
  request,
  params,
}: ActionFunctionArgs): Promise<JSONResponseUtil<BookApiModel>> => {
  const entryId = Number(params.entryId);
  const formData = await request.formData();
  const { book } = parseFormData<EditBookFormData>(formData);

  return failWhenInvalid(async () => {
    const valid = await UpdateBookSchema.validate(book);

    return saveWithNewImages(entryId, formData, () => bookService.updateBook(entryId, valid));
  });
};
