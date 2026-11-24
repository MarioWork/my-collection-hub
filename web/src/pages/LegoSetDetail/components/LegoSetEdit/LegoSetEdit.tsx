import { yupResolver } from '@hookform/resolvers/yup';
import { useFetcher, useLoaderData, useNavigate } from 'react-router';
import type { LegoSetApiModel } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil, type LoaderDataUtil, SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryEditPanel from '@components/EntryEditPanel';
import LegoSetFormFields from '@components/LegoSetFormFields';
import {
  getInitialLegoSetValues,
  legoSetFormSchema,
  toLegoSetPayload,
} from '@components/LegoSetFormFields/legoSetFormUtils';
import { useCloseOnSuccess } from '@hooks/useCloseOnSuccess';
import { useFormCompat } from '@hooks/useFormCompat';
import { createFormData, isSamePayload } from '@utils/formDataUtils';
import type { loader } from './legoSetEditLoader';

const FORM_ID = 'edit-lego-set';
const BACK = -1;
const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);

// Routed under the set's page (`/lego/sets/:entryId/edit`): its fields, filled in, and its images. Images change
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
    <EntryEditPanel
      entry={legoSet}
      formId={FORM_ID}
      fields={<LegoSetFormFields control={control} idPrefix={FORM_ID} options={options} />}
      failure={failure}
      existingEntryPath={LEGO_PATHS.entries.detail}
      isSubmitting={isSubmitting}
      onSubmit={(event) => void onSubmit(event)}
      onClose={close}
    />
  );
}

export default LegoSetEdit;
