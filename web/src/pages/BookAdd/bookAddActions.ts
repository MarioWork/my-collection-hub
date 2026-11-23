import { redirect, type ActionFunctionArgs } from 'react-router';
import { SectionUtil, type JSONResponseUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import bookService from '@services/bookService/bookService';
import { CreateBookSchema, type CreateBook } from '@services/bookService/bookService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { addNewEntryToCollections, NewEntryCollectionIdsSchema, partlySavedEntry } from '@utils/entryMembershipUtils';
import { parseFormData } from '@utils/formDataUtils';

type AddBookFormData = { book: CreateBook; collectionIds: number[] };

const BOOKS_PATHS = sectionRoutesPaths(SectionUtil.BOOKS);

// Creates the book, files it in the ticked collections, then opens its page (where images are added).
export const createBookAction = async ({ request }: ActionFunctionArgs): Promise<JSONResponseUtil | Response> => {
  const { book, collectionIds } = parseFormData<AddBookFormData>(await request.formData());

  return failWhenInvalid(async () => {
    const validBook = await CreateBookSchema.validate(book);
    const validCollectionIds = await NewEntryCollectionIdsSchema.validate(collectionIds ?? []);
    const created = await bookService.addBook(validBook);

    if (!created.success || !created.data) return created;

    const failedNames = await addNewEntryToCollections(created.data.id, validCollectionIds, SectionUtil.BOOKS);

    if (failedNames.length > 0) return partlySavedEntry(created.data, failedNames);

    return redirect(BOOKS_PATHS.catalogue.detail(String(created.data.id)));
  });
};
