import { yupResolver } from '@hookform/resolvers/yup';
import { useLoaderData } from 'react-router';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryAddForm from '@components/EntryAddForm';
import MediaFormFields from '@components/MediaFormFields';
import {
  getInitialMediaTitleValues,
  mediaTitleFormSchema,
  toMediaTitlePayload,
} from '@components/MediaFormFields/mediaFormUtils';
import PageHeader from '@components/PageHeader';
import { useEntryAdd } from '@hooks/useEntryAdd';
import { useFormCompat } from '@hooks/useFormCompat';
import { SECTION_ICONS } from '@utils/navigationUtils';
import type { loader } from './mediaAddLoader';

const FORM_ID = 'add-title';
const FORM_LABEL = 'New title';
const MEDIA_PATHS = sectionRoutesPaths(SectionUtil.MEDIA);

// Add a title: its name (the one required field), category, type, format, platform and year, and which collections
// it goes in. Saving opens its page, where images are added.
function MediaAdd() {
  const { options, collections } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { collectionIds, setCollectionIds, submitEntry, isSubmitting, failure } = useEntryAdd(collections);
  const { control, handleSubmit } = useFormCompat({
    defaultValues: getInitialMediaTitleValues(null),
    resolver: yupResolver(mediaTitleFormSchema),
  });

  const onSubmit = handleSubmit((values) => submitEntry(toMediaTitlePayload(values)));

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={SECTION_ICONS[SectionUtil.MEDIA]}
        title="Add title"
        description="Only the name is needed; the rest can wait."
        backTo={MEDIA_PATHS.entries.BASE}
        backLabel="Titles"
      />
      <EntryAddForm
        formId={FORM_ID}
        label={FORM_LABEL}
        fields={<MediaFormFields control={control} idPrefix={FORM_ID} options={options} />}
        collections={collections}
        checkedCollectionIds={collectionIds}
        onCollectionsChange={setCollectionIds}
        failure={failure}
        existingEntryPath={MEDIA_PATHS.entries.detail}
        isSubmitting={isSubmitting}
        submitLabel="Save title"
        onSubmit={(event) => void onSubmit(event)}
      />
    </div>
  );
}

export default MediaAdd;
