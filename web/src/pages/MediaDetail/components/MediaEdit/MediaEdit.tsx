import { yupResolver } from '@hookform/resolvers/yup';
import { useFetcher, useLoaderData, useNavigate } from 'react-router';
import type { MediaTitleApiModel } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil, type LoaderDataUtil, SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryEditPanel from '@components/EntryEditPanel';
import MediaFormFields from '@components/MediaFormFields';
import {
  getInitialMediaTitleValues,
  mediaTitleFormSchema,
  toMediaTitlePayload,
} from '@components/MediaFormFields/mediaFormUtils';
import { useCloseOnSuccess } from '@hooks/useCloseOnSuccess';
import { useFormCompat } from '@hooks/useFormCompat';
import { createFormData, isSamePayload } from '@utils/formDataUtils';
import type { loader } from './mediaEditLoader';

const FORM_ID = 'edit-title';
const BACK = -1;
const MEDIA_PATHS = sectionRoutesPaths(SectionUtil.MEDIA);

// Routed under the title's page (`/media/titles/:entryId/edit`): its fields, filled in, and its images. Images
// change right away; Save writes the fields and goes back to the title.
function MediaEdit() {
  const { title, options } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const fetcher = useFetcher<JSONResponseUtil<MediaTitleApiModel>>();
  const navigate = useNavigate();
  const { control, handleSubmit } = useFormCompat({
    defaultValues: getInitialMediaTitleValues(title),
    resolver: yupResolver(mediaTitleFormSchema),
  });
  const isSubmitting = fetcher.state !== 'idle';
  const failure = fetcher.data?.success === false ? fetcher.data.error : undefined;

  const close = () => void navigate(BACK);

  useCloseOnSuccess(fetcher, close);

  const onSubmit = handleSubmit((values) => {
    const payload = toMediaTitlePayload(values);
    const isUnchanged = isSamePayload(toMediaTitlePayload(getInitialMediaTitleValues(title)), payload);

    if (isUnchanged) {
      close();

      return;
    }

    void fetcher.submit(createFormData({ title: payload }), { method: HttpVerbsUtil.PATCH });
  });

  return (
    <EntryEditPanel
      entry={title}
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
