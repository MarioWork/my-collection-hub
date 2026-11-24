import { yupResolver } from '@hookform/resolvers/yup';
import { useFetcher, useLoaderData, useNavigate } from 'react-router';
import type { StatueApiModel } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil, type LoaderDataUtil, SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryEditPanel from '@components/EntryEditPanel';
import StatueFormFields from '@components/StatueFormFields';
import {
  getInitialStatueValues,
  statueFormSchema,
  toStatuePayload,
} from '@components/StatueFormFields/statueFormUtils';
import { useCloseOnSuccess } from '@hooks/useCloseOnSuccess';
import { useFormCompat } from '@hooks/useFormCompat';
import { createFormData, isSamePayload } from '@utils/formDataUtils';
import type { loader } from './statueEditLoader';

const FORM_ID = 'edit-statue';
const BACK = -1;
const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

// Routed under the statue's page (`/statues/statues/:entryId/edit`): its fields, filled in, and its images. Images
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
    <EntryEditPanel
      entry={statue}
      formId={FORM_ID}
      fields={<StatueFormFields control={control} idPrefix={FORM_ID} options={options} />}
      failure={failure}
      existingEntryPath={STATUES_PATHS.entries.detail}
      isSubmitting={isSubmitting}
      onSubmit={(event) => void onSubmit(event)}
      onClose={close}
    />
  );
}

export default StatueEdit;
