import { yupResolver } from '@hookform/resolvers/yup';
import { useFetcher, useLoaderData, useNavigate } from 'react-router';
import type { MediaTitleApiModel } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil, type LoaderDataUtil } from '@app-types/utility';
import CancelButton from '@components/CancelButton';
import EntryPhotoManager from '@components/EntryPhotoManager';
import FormPanel from '@components/FormPanel';
import InlineAlert from '@components/InlineAlert';
import MediaFormFields from '@components/MediaFormFields';
import {
  getInitialMediaTitleValues,
  mediaTitleFormSchema,
  toMediaTitlePayload,
} from '@components/MediaFormFields/mediaFormUtils';
import SubmitButton from '@components/SubmitButton';
import { useCloseOnSuccess } from '@hooks/useCloseOnSuccess';
import { useFormCompat } from '@hooks/useFormCompat';
import { GENERIC_WRITE_ERROR } from '@utils/errorMessageUtils';
import { createFormData, isSamePayload } from '@utils/formDataUtils';
import type { loader } from './mediaEditLoader';

const FORM_ID = 'edit-title';
const BACK = -1;

// Routed under the title's page (`/media/catalogue/:entryId/edit`): its fields, filled in, and its photos. Photos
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
    <FormPanel
      title={`Edit ${title.name}`}
      description="Its details and photos. Quantity, price and tags are on each collection's item."
      onClose={close}
      isWide
      footer={
        <>
          <CancelButton isSubmitting={isSubmitting} onCancel={close} />
          <SubmitButton isSubmitting={isSubmitting} form={FORM_ID}>
            Save
          </SubmitButton>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <form id={FORM_ID} onSubmit={(event) => void onSubmit(event)} noValidate>
          <MediaFormFields control={control} idPrefix={FORM_ID} options={options} />
          {failure ? (
            <InlineAlert tone="error" className="mt-4">
              {failure.message ?? GENERIC_WRITE_ERROR}
            </InlineAlert>
          ) : null}
        </form>
        <EntryPhotoManager entry={title} />
      </div>
    </FormPanel>
  );
}

export default MediaEdit;
