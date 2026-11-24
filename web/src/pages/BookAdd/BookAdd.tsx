import { yupResolver } from '@hookform/resolvers/yup';
import { useLoaderData } from 'react-router';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import BookFormFields from '@components/BookFormFields';
import { bookFormSchema, getInitialBookValues, toBookPayload } from '@components/BookFormFields/bookFormUtils';
import EntryAddForm from '@components/EntryAddForm';
import PageHeader from '@components/PageHeader';
import { useEntryAdd } from '@hooks/useEntryAdd';
import { useFormCompat } from '@hooks/useFormCompat';
import { SECTION_ICONS } from '@utils/navigationUtils';
import type { loader } from './bookAddLoader';

const FORM_ID = 'add-book';
const FORM_LABEL = 'New book';
const BOOKS_PATHS = sectionRoutesPaths(SectionUtil.BOOKS);

// Add a book: its name (the one required field), category, author, series, volume, format and ISBN, and which
// collections it goes in. Saving opens its page, where images are added.
function BookAdd() {
  const { options, collections } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { collectionIds, setCollectionIds, submitEntry, isSubmitting, failure } = useEntryAdd(collections);
  const { control, handleSubmit } = useFormCompat({
    defaultValues: getInitialBookValues(null),
    resolver: yupResolver(bookFormSchema),
  });

  const onSubmit = handleSubmit((values) => submitEntry(toBookPayload(values)));

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={SECTION_ICONS[SectionUtil.BOOKS]}
        title="Add book"
        description="Only the name is needed; the rest can wait."
        backTo={BOOKS_PATHS.entries.BASE}
        backLabel="Books"
      />
      <EntryAddForm
        formId={FORM_ID}
        label={FORM_LABEL}
        fields={<BookFormFields control={control} idPrefix={FORM_ID} options={options} />}
        collections={collections}
        checkedCollectionIds={collectionIds}
        onCollectionsChange={setCollectionIds}
        failure={failure}
        existingEntryPath={BOOKS_PATHS.entries.detail}
        isSubmitting={isSubmitting}
        submitLabel="Save book"
        onSubmit={(event) => void onSubmit(event)}
      />
    </div>
  );
}

export default BookAdd;
