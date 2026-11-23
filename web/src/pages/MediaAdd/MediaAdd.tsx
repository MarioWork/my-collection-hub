import { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useFetcher, useLoaderData } from 'react-router';
import type { CollectionId } from '@app-types/models';
import { HttpVerbsUtil, SectionUtil, type JSONResponseUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import CollectionChecklist from '@components/CollectionChecklist';
import InlineAlert from '@components/InlineAlert';
import PageHeader from '@components/PageHeader';
import MediaFormFields from '@components/MediaFormFields';
import {
  getInitialMediaTitleValues,
  mediaTitleFormSchema,
  toMediaTitlePayload,
} from '@components/MediaFormFields/mediaFormUtils';
import SubmitButton from '@components/SubmitButton';
import TextLink from '@components/TextLink';
import { useFormCompat } from '@hooks/useFormCompat';
import { GENERIC_WRITE_ERROR } from '@utils/errorMessageUtils';
import { createFormData } from '@utils/formDataUtils';
import { SECTION_ICONS } from '@utils/navigationUtils';
import type { loader } from './mediaAddLoader';

const FORM_ID = 'add-title';
const MEDIA_PATHS = sectionRoutesPaths(SectionUtil.MEDIA);

// Add a title: its name (the one required field), category, type, format, platform and year, and which collections
// it goes in.
// Saving opens its page, where photos are added.
function MediaAdd() {
  const { options, collections } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const fetcher = useFetcher<JSONResponseUtil>();
  const defaultIds = collections.filter((collection) => collection.isDefault).map((collection) => collection.id);
  const [collectionIds, setCollectionIds] = useState<CollectionId[]>(defaultIds);
  const { control, handleSubmit } = useFormCompat({
    defaultValues: getInitialMediaTitleValues(null),
    resolver: yupResolver(mediaTitleFormSchema),
  });
  const isSubmitting = fetcher.state !== 'idle';
  const failure = fetcher.data?.success === false ? fetcher.data.error : undefined;

  const onSubmit = handleSubmit((values) => {
    void fetcher.submit(createFormData({ title: toMediaTitlePayload(values), collectionIds }), {
      method: HttpVerbsUtil.POST,
    });
  });

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={SECTION_ICONS[SectionUtil.MEDIA]}
        title="Add title"
        description="Only the name is needed; the rest can wait."
        backTo={MEDIA_PATHS.catalogue.BASE}
        backLabel="Titles"
      />
      <form
        id={FORM_ID}
        onSubmit={(event) => void onSubmit(event)}
        noValidate
        className="flex flex-col gap-6 rounded-xl border bg-card p-4"
      >
        <MediaFormFields control={control} idPrefix={FORM_ID} options={options} />
        <CollectionChecklist
          collections={collections}
          checkedIds={collectionIds}
          onChange={setCollectionIds}
          idPrefix={`${FORM_ID}-collection`}
        />
        {failure ? (
          <InlineAlert tone="error">
            {failure.message ?? GENERIC_WRITE_ERROR}
            {failure.existingId ? (
              <>
                {' '}
                <TextLink to={MEDIA_PATHS.catalogue.detail(String(failure.existingId))}>Open it</TextLink>
              </>
            ) : null}
          </InlineAlert>
        ) : null}
        <SubmitButton isSubmitting={isSubmitting} className="self-end">
          Save title
        </SubmitButton>
      </form>
    </div>
  );
}

export default MediaAdd;
