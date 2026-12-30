import { yupResolver } from '@hookform/resolvers/yup';
import { useLoaderData } from 'react-router';
import type { BookApiModel } from '@app-types/models';
import { type LoaderDataUtil, SectionUtil } from '@app-types/utility';
import BookFormFields from '@components/BookFormFields';
import { bookFormSchema, getInitialBookValues, toBookPayload } from '@components/BookFormFields/bookFormUtils';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryEditPanel from '@components/EntryEditPanel';
import { useEntryEdit } from '@hooks/useEntryEdit';
import { useFormCompat } from '@hooks/useFormCompat';
import { isSamePayload } from '@utils/formDataUtils';
import type { loader } from './bookEditLoader';

const FORM_ID = 'edit-book';
const BOOKS_PATHS = sectionRoutesPaths(SectionUtil.BOOKS);

// Routed under the book's page (`/books/books/:entryId/edit`): its fields, filled in, and its images. Save
// writes the fields, adds the new images and goes back to the book.
function BookEdit() {
  const { book, options } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { pendingImages, isSubmitting, failure, close, save } = useEntryEdit<BookApiModel>();
  const { control, handleSubmit } = useFormCompat({
    defaultValues: getInitialBookValues(book),
    resolver: yupResolver(bookFormSchema),
  });

  const onSubmit = handleSubmit((values) => {
    const payload = toBookPayload(values);
    const isUnchanged = isSamePayload(toBookPayload(getInitialBookValues(book)), payload);

    void save({ book: payload }, { isUnchanged });
  });

  return (
    <EntryEditPanel
      entry={book}
      pendingImages={pendingImages}
      formId={FORM_ID}
      fields={<BookFormFields control={control} idPrefix={FORM_ID} options={options} />}
      failure={failure}
      existingEntryPath={BOOKS_PATHS.entries.detail}
      isSubmitting={isSubmitting}
      onSubmit={(event) => void onSubmit(event)}
      onClose={close}
    />
  );
}

export default BookEdit;
