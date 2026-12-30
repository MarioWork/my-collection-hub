import { yupResolver } from '@hookform/resolvers/yup';
import { useLoaderData } from 'react-router';
import type { LegoSetApiModel } from '@app-types/models';
import { type LoaderDataUtil, SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryEditPanel from '@components/EntryEditPanel';
import LegoSetFormFields from '@components/LegoSetFormFields';
import {
  getInitialLegoSetValues,
  legoSetFormSchema,
  toLegoSetPayload,
} from '@components/LegoSetFormFields/legoSetFormUtils';
import { useEntryEdit } from '@hooks/useEntryEdit';
import { useFormCompat } from '@hooks/useFormCompat';
import { isSamePayload } from '@utils/formDataUtils';
import type { loader } from './legoSetEditLoader';

const FORM_ID = 'edit-lego-set';
const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);

// Routed under the set's page (`/lego/sets/:entryId/edit`): its fields, filled in, and its images. Save
// writes the fields, adds the new images and goes back to the set.
function LegoSetEdit() {
  const { legoSet, options } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { pendingImages, isSubmitting, failure, close, save } = useEntryEdit<LegoSetApiModel>();
  const { control, handleSubmit } = useFormCompat({
    defaultValues: getInitialLegoSetValues(legoSet),
    resolver: yupResolver(legoSetFormSchema),
  });

  const onSubmit = handleSubmit((values) => {
    const payload = toLegoSetPayload(values);
    const isUnchanged = isSamePayload(toLegoSetPayload(getInitialLegoSetValues(legoSet)), payload);

    void save({ legoSet: payload }, { isUnchanged });
  });

  return (
    <EntryEditPanel
      entry={legoSet}
      pendingImages={pendingImages}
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
