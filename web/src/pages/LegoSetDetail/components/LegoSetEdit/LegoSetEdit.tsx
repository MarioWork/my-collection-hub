import { yupResolver } from '@hookform/resolvers/yup';
import { useFetcher, useLoaderData, useNavigate } from 'react-router';
import type { LegoSetApiModel } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil, type LoaderDataUtil } from '@app-types/utility';
import CancelButton from '@components/CancelButton';
import EntryPhotoManager from '@components/EntryPhotoManager';
import FormPanel from '@components/FormPanel';
import InlineAlert from '@components/InlineAlert';
import LegoSetFormFields from '@components/LegoSetFormFields';
import {
  getInitialLegoSetValues,
  legoSetFormSchema,
  toLegoSetPayload,
} from '@components/LegoSetFormFields/legoSetFormUtils';
import SubmitButton from '@components/SubmitButton';
import { useCloseOnSuccess } from '@hooks/useCloseOnSuccess';
import { useFormCompat } from '@hooks/useFormCompat';
import { GENERIC_WRITE_ERROR } from '@utils/errorMessageUtils';
import { createFormData, isSamePayload } from '@utils/formDataUtils';
import type { loader } from './legoSetEditLoader';

const FORM_ID = 'edit-lego-set';
const BACK = -1;

// Routed under the set's page (`/lego/catalogue/:entryId/edit`): its fields, filled in, and its photos. Photos change
// right away; Save writes the fields and goes back to the set.
function LegoSetEdit() {
  const { legoSet, options } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const fetcher = useFetcher<JSONResponseUtil<LegoSetApiModel>>();
  const navigate = useNavigate();
  const { control, handleSubmit } = useFormCompat({
    defaultValues: getInitialLegoSetValues(legoSet),
    resolver: yupResolver(legoSetFormSchema),
  });
  const isSubmitting = fetcher.state !== 'idle';
  const failure = fetcher.data?.success === false ? fetcher.data.error : undefined;

  const close = () => void navigate(BACK);

  useCloseOnSuccess(fetcher, close);

  const onSubmit = handleSubmit((values) => {
    const payload = toLegoSetPayload(values);
    const isUnchanged = isSamePayload(toLegoSetPayload(getInitialLegoSetValues(legoSet)), payload);

    if (isUnchanged) {
      close();

      return;
    }

    void fetcher.submit(createFormData({ legoSet: payload }), { method: HttpVerbsUtil.PATCH });
  });

  return (
    <FormPanel
      title={`Edit ${legoSet.name}`}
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
          <LegoSetFormFields control={control} idPrefix={FORM_ID} options={options} />
          {failure ? (
            <InlineAlert tone="error" className="mt-4">
              {failure.message ?? GENERIC_WRITE_ERROR}
            </InlineAlert>
          ) : null}
        </form>
        <EntryPhotoManager entry={legoSet} />
      </div>
    </FormPanel>
  );
}

export default LegoSetEdit;
