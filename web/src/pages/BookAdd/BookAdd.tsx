import { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useFetcher, useLoaderData } from 'react-router';
import type { CollectionId } from '@app-types/models';
import { HttpVerbsUtil, SectionUtil, type JSONResponseUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import BookFormFields from '@components/BookFormFields';
import { bookFormSchema, getInitialBookValues, toBookPayload } from '@components/BookFormFields/bookFormUtils';
import CollectionChecklist from '@components/CollectionChecklist';
import InlineAlert from '@components/InlineAlert';
import PageHeader from '@components/PageHeader';
import SubmitButton from '@components/SubmitButton';
import TextLink from '@components/TextLink';
import { useFormCompat } from '@hooks/useFormCompat';
import { GENERIC_WRITE_ERROR } from '@utils/errorMessageUtils';
import { createFormData } from '@utils/formDataUtils';
import { SECTION_ICONS } from '@utils/navigationUtils';
import type { loader } from './bookAddLoader';

const FORM_ID = 'add-book';
const COLLECTION_ID_PREFIX = 'add-book-collection';
const BOOKS_PATHS = sectionRoutesPaths(SectionUtil.BOOKS);

// Add a book: its name (the one required field), category, author, series, volume, format and ISBN, and which
// collections it goes in.
// Saving opens its page, where photos are added.
function BookAdd() {
  const { options, collections } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const fetcher = useFetcher<JSONResponseUtil>();
  const defaultIds = collections.filter((collection) => collection.isDefault).map((collection) => collection.id);
  const [collectionIds, setCollectionIds] = useState<CollectionId[]>(defaultIds);
  const { control, handleSubmit } = useFormCompat({
    defaultValues: getInitialBookValues(null),
    resolver: yupResolver(bookFormSchema),
  });
  const isSubmitting = fetcher.state !== 'idle';
  const failure = fetcher.data?.success === false ? fetcher.data.error : undefined;

  const onSubmit = handleSubmit((values) => {
    void fetcher.submit(createFormData({ book: toBookPayload(values), collectionIds }), {
      method: HttpVerbsUtil.POST,
    });
  });

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={SECTION_ICONS[SectionUtil.BOOKS]}
        title="Add book"
        description="Only the name is needed; the rest can wait."
        backTo={BOOKS_PATHS.catalogue.BASE}
        backLabel="Books"
      />
      <form
        id={FORM_ID}
        onSubmit={(event) => void onSubmit(event)}
        noValidate
        className="flex flex-col gap-6 rounded-xl border bg-card p-4"
      >
        <BookFormFields control={control} idPrefix={FORM_ID} options={options} />
        <CollectionChecklist
          collections={collections}
          checkedIds={collectionIds}
          onChange={setCollectionIds}
          idPrefix={COLLECTION_ID_PREFIX}
        />
        {failure ? (
          <InlineAlert tone="error">
            {failure.message ?? GENERIC_WRITE_ERROR}
            {failure.existingId ? (
              <>
                {' '}
                <TextLink to={BOOKS_PATHS.catalogue.detail(String(failure.existingId))}>Open it</TextLink>
              </>
            ) : null}
          </InlineAlert>
        ) : null}
        <SubmitButton isSubmitting={isSubmitting} className="self-end">
          Save book
        </SubmitButton>
      </form>
    </div>
  );
}

export default BookAdd;
