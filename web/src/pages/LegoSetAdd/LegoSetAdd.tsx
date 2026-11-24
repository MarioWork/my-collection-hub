import { yupResolver } from '@hookform/resolvers/yup';
import { useLoaderData } from 'react-router';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryAddForm from '@components/EntryAddForm';
import LegoSetFormFields from '@components/LegoSetFormFields';
import {
  getInitialLegoSetValues,
  legoSetFormSchema,
  toLegoSetPayload,
} from '@components/LegoSetFormFields/legoSetFormUtils';
import PageHeader from '@components/PageHeader';
import { useEntryAdd } from '@hooks/useEntryAdd';
import { useFormCompat } from '@hooks/useFormCompat';
import { SECTION_ICONS } from '@utils/navigationUtils';
import type { loader } from './legoSetAddLoader';

const FORM_ID = 'add-lego-set';
const FORM_LABEL = 'New set';
const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);

// Add a set: its name (the one required field), theme, set number, pieces and year, and which collections it goes
// in. Saving opens its page, where images are added. A set number another set has is refused with a link to that set.
function LegoSetAdd() {
  const { options, collections } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { collectionIds, setCollectionIds, submitEntry, isSubmitting, failure } = useEntryAdd(collections);
  const { control, handleSubmit } = useFormCompat({
    defaultValues: getInitialLegoSetValues(null),
    resolver: yupResolver(legoSetFormSchema),
  });

  const onSubmit = handleSubmit((values) => submitEntry(toLegoSetPayload(values)));

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={SECTION_ICONS[SectionUtil.LEGO]}
        title="Add set"
        description="Only the name is needed; the rest can wait."
        backTo={LEGO_PATHS.entries.BASE}
        backLabel="Sets"
      />
      <EntryAddForm
        formId={FORM_ID}
        label={FORM_LABEL}
        fields={<LegoSetFormFields control={control} idPrefix={FORM_ID} options={options} />}
        collections={collections}
        checkedCollectionIds={collectionIds}
        onCollectionsChange={setCollectionIds}
        failure={failure}
        existingEntryPath={LEGO_PATHS.entries.detail}
        isSubmitting={isSubmitting}
        submitLabel="Save set"
        onSubmit={(event) => void onSubmit(event)}
      />
    </div>
  );
}

export default LegoSetAdd;
