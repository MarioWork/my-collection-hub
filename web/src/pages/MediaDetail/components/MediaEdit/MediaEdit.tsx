import { yupResolver } from '@hookform/resolvers/yup';
import { useLoaderData } from 'react-router';
import type { MediaTitleApiModel } from '@app-types/models';
import { type LoaderDataUtil, SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryEditPanel from '@components/EntryEditPanel';
import MediaFormFields from '@components/MediaFormFields';
import {
  getInitialMediaTitleValues,
  mediaTitleFormSchema,
  toMediaTitlePayload,
} from '@components/MediaFormFields/mediaFormUtils';
import { useEntryEdit } from '@hooks/useEntryEdit';
import { useFormCompat } from '@hooks/useFormCompat';
import { isSamePayload } from '@utils/formDataUtils';
import type { loader } from './mediaEditLoader';

const FORM_ID = 'edit-title';
const MEDIA_PATHS = sectionRoutesPaths(SectionUtil.MEDIA);

// Routed under the title's page (`/media/titles/:entryId/edit`): its fields, filled in, and its images. Save
// writes the fields, adds the new images and goes back to the title.
function MediaEdit() {
  const { title, options } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { pendingImages, isSubmitting, failure, close, save } = useEntryEdit<MediaTitleApiModel>();
  const { control, handleSubmit } = useFormCompat({
    defaultValues: getInitialMediaTitleValues(title),
    resolver: yupResolver(mediaTitleFormSchema),
  });

  const onSubmit = handleSubmit((values) => {
    const payload = toMediaTitlePayload(values);
    const isUnchanged = isSamePayload(toMediaTitlePayload(getInitialMediaTitleValues(title)), payload);

    void save({ title: payload }, { isUnchanged });
  });

  return (
    <EntryEditPanel
      entry={title}
      pendingImages={pendingImages}
      formId={FORM_ID}
      fields={<MediaFormFields control={control} idPrefix={FORM_ID} options={options} />}
      failure={failure}
      existingEntryPath={MEDIA_PATHS.entries.detail}
      isSubmitting={isSubmitting}
      onSubmit={(event) => void onSubmit(event)}
      onClose={close}
    />
  );
}

export default MediaEdit;
