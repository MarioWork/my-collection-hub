import { yupResolver } from '@hookform/resolvers/yup';
import { useLoaderData } from 'react-router';
import type { StatueApiModel } from '@app-types/models';
import { type LoaderDataUtil, SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryEditPanel from '@components/EntryEditPanel';
import StatueFormFields from '@components/StatueFormFields';
import {
  getInitialStatueValues,
  statueFormSchema,
  toStatuePayload,
} from '@components/StatueFormFields/statueFormUtils';
import { useEntryEdit } from '@hooks/useEntryEdit';
import { useFormCompat } from '@hooks/useFormCompat';
import { isSamePayload } from '@utils/formDataUtils';
import type { loader } from './statueEditLoader';

const FORM_ID = 'edit-statue';
const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

// Routed under the statue's page (`/statues/statues/:entryId/edit`): its fields, filled in, and its images. Save
// writes the fields, adds the new images and goes back to the statue.
function StatueEdit() {
  const { statue, options } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { pendingImages, isSubmitting, failure, close, save } = useEntryEdit<StatueApiModel>();
  const { control, handleSubmit } = useFormCompat({
    defaultValues: getInitialStatueValues(statue),
    resolver: yupResolver(statueFormSchema),
  });

  const onSubmit = handleSubmit((values) => {
    const payload = toStatuePayload(values);
    const isUnchanged = isSamePayload(toStatuePayload(getInitialStatueValues(statue)), payload);

    void save({ statue: payload }, { isUnchanged });
  });

  return (
    <EntryEditPanel
      entry={statue}
      pendingImages={pendingImages}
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
