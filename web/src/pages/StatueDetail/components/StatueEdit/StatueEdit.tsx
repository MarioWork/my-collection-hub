import { yupResolver } from '@hookform/resolvers/yup';
import { useFetcher, useLoaderData, useNavigate } from 'react-router';
import type { StatueApiModel } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil, type LoaderDataUtil } from '@app-types/utility';
import CancelButton from '@components/CancelButton';
import EntryPhotoManager from '@components/EntryPhotoManager';
import FormPanel from '@components/FormPanel';
import InlineAlert from '@components/InlineAlert';
import StatueFormFields from '@components/StatueFormFields';
import {
  getInitialStatueValues,
  statueFormSchema,
  toStatuePayload,
} from '@components/StatueFormFields/statueFormUtils';
import SubmitButton from '@components/SubmitButton';
import { useCloseOnSuccess } from '@hooks/useCloseOnSuccess';
import { useFormCompat } from '@hooks/useFormCompat';
import { GENERIC_WRITE_ERROR } from '@utils/errorMessageUtils';
import { createFormData, isSamePayload } from '@utils/formDataUtils';
import type { loader } from './statueEditLoader';

const FORM_ID = 'edit-statue';
const BACK = -1;

// Routed under the statue's page (`/statues/catalogue/:entryId/edit`): its fields, filled in, and its photos. Photos
// change right away; Save writes the fields and goes back to the statue.
function StatueEdit() {
  const { statue, options } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const fetcher = useFetcher<JSONResponseUtil<StatueApiModel>>();
  const navigate = useNavigate();
  const { control, handleSubmit } = useFormCompat({
    defaultValues: getInitialStatueValues(statue),
    resolver: yupResolver(statueFormSchema),
  });
  const isSubmitting = fetcher.state !== 'idle';
  const failure = fetcher.data?.success === false ? fetcher.data.error : undefined;

  const close = () => void navigate(BACK);

  useCloseOnSuccess(fetcher, close);

  const onSubmit = handleSubmit((values) => {
    const payload = toStatuePayload(values);
    const isUnchanged = isSamePayload(toStatuePayload(getInitialStatueValues(statue)), payload);

    if (isUnchanged) {
      close();

      return;
    }

    void fetcher.submit(createFormData({ statue: payload }), { method: HttpVerbsUtil.PATCH });
  });

  return (
    <FormPanel
      title={`Edit ${statue.name}`}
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
          <StatueFormFields control={control} idPrefix={FORM_ID} options={options} />
          {failure ? (
            <InlineAlert tone="error" className="mt-4">
              {failure.message ?? GENERIC_WRITE_ERROR}
            </InlineAlert>
          ) : null}
        </form>
        <EntryPhotoManager entry={statue} />
      </div>
    </FormPanel>
  );
}

export default StatueEdit;
