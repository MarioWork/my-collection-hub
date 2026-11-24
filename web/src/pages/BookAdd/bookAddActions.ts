import type { ActionFunctionArgs } from 'react-router';
import { SectionUtil, type JSONResponseUtil } from '@app-types/utility';
import bookService from '@services/bookService/bookService';
import { CreateBookSchema, type BookFields } from '@services/bookService/bookService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { openCreatedEntry, type NewEntryFormData } from '@utils/entryRouteActions';
import { parseFormData } from '@utils/formDataUtils';

// Creates the book with its first copy in each ticked collection (one request, all or nothing), then opens its
// page (where images are added). An ISBN another book has comes back as the API's 409, naming it.
export const createBookAction = async ({ request }: ActionFunctionArgs): Promise<JSONResponseUtil | Response> => {
  const { entry, collectionIds } = parseFormData<NewEntryFormData<BookFields>>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await CreateBookSchema.validate({ ...entry, collectionIds });

    return openCreatedEntry(await bookService.addBook(valid), SectionUtil.BOOKS);
  });
};
