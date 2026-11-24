import { yupResolver } from '@hookform/resolvers/yup';
import { useFetcher, useLoaderData, useNavigate } from 'react-router';
import type { BookApiModel } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil, type LoaderDataUtil, SectionUtil } from '@app-types/utility';
import BookFormFields from '@components/BookFormFields';
import { bookFormSchema, getInitialBookValues, toBookPayload } from '@components/BookFormFields/bookFormUtils';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryEditPanel from '@components/EntryEditPanel';
import { useCloseOnSuccess } from '@hooks/useCloseOnSuccess';
import { useFormCompat } from '@hooks/useFormCompat';
import { createFormData, isSamePayload } from '@utils/formDataUtils';
import type { loader } from './bookEditLoader';

const FORM_ID = 'edit-book';
const BACK = -1;
const BOOKS_PATHS = sectionRoutesPaths(SectionUtil.BOOKS);

// Routed under the book's page (`/books/books/:entryId/edit`): its fields, filled in, and its images. Images
// change right away; Save writes the fields and goes back to the book.
function BookEdit() {
  const { book, options } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const fetcher = useFetcher<JSONResponseUtil<BookApiModel>>();
  const navigate = useNavigate();
  const { control, handleSubmit } = useFormCompat({
    defaultValues: getInitialBookValues(book),
    resolver: yupResolver(bookFormSchema),
  });
  const isSubmitting = fetcher.state !== 'idle';
  const failure = fetcher.data?.success === false ? fetcher.data.error : undefined;

  const close = () => void navigate(BACK);

  useCloseOnSuccess(fetcher, close);

  const onSubmit = handleSubmit((values) => {
    const payload = toBookPayload(values);
    const isUnchanged = isSamePayload(toBookPayload(getInitialBookValues(book)), payload);

    if (isUnchanged) {
      close();

      return;
    }

    void fetcher.submit(createFormData({ book: payload }), { method: HttpVerbsUtil.PATCH });
  });

  return (
    <EntryEditPanel
      entry={book}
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
