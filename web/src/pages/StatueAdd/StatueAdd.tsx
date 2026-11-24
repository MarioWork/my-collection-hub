import { yupResolver } from '@hookform/resolvers/yup';
import { useLoaderData } from 'react-router';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryAddForm from '@components/EntryAddForm';
import PageHeader from '@components/PageHeader';
import StatueFormFields from '@components/StatueFormFields';
import {
  getInitialStatueValues,
  statueFormSchema,
  toStatuePayload,
} from '@components/StatueFormFields/statueFormUtils';
import { useEntryAdd } from '@hooks/useEntryAdd';
import { useFormCompat } from '@hooks/useFormCompat';
import { SECTION_ICONS } from '@utils/navigationUtils';
import type { loader } from './statueAddLoader';

const FORM_ID = 'add-statue';
const FORM_LABEL = 'New statue';
const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

// Add a statue: its name (the one required field), category, maker and scale, and which collections it goes in.
// Saving opens its page, where images are added.
function StatueAdd() {
  const { options, collections } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { collectionIds, setCollectionIds, submitEntry, isSubmitting, failure } = useEntryAdd(collections);
  const { control, handleSubmit } = useFormCompat({
    defaultValues: getInitialStatueValues(null),
    resolver: yupResolver(statueFormSchema),
  });

  const onSubmit = handleSubmit((values) => submitEntry(toStatuePayload(values)));

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={SECTION_ICONS[SectionUtil.STATUES]}
        title="Add statue"
        description="Only the name is needed; the rest can wait."
        backTo={STATUES_PATHS.entries.BASE}
        backLabel="Statues"
      />
      <EntryAddForm
        formId={FORM_ID}
        label={FORM_LABEL}
        fields={<StatueFormFields control={control} idPrefix={FORM_ID} options={options} />}
        collections={collections}
        checkedCollectionIds={collectionIds}
        onCollectionsChange={setCollectionIds}
        failure={failure}
        existingEntryPath={STATUES_PATHS.entries.detail}
        isSubmitting={isSubmitting}
        submitLabel="Save statue"
        onSubmit={(event) => void onSubmit(event)}
      />
    </div>
  );
}

export default StatueAdd;
