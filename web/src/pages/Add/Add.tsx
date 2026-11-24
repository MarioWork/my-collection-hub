import { useEffect } from 'react';
import { useLoaderData } from 'react-router';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import PageHeader from '@components/PageHeader';
import { SECTION_ICONS } from '@utils/navigationUtils';
import { useGoBack } from '@hooks/useGoBack';
import { AddStepUtil } from './addUtils';
import AddSteps from './components/AddSteps';
import type { loader } from './addLoader';
import { useAddFlow } from './hooks/useAddFlow';

const STEP_TITLES: Record<AddStepUtil, string> = {
  [AddStepUtil.FORM]: 'New funko',
  [AddStepUtil.SAVED]: 'Saved',
};

const STEP_DESCRIPTIONS: Record<AddStepUtil, string> = {
  [AddStepUtil.FORM]: 'Images, details and the collections it goes in. One Save does it all.',
  [AddStepUtil.SAVED]: 'On to the next one.',
};

// The form → saved card → next one. Always a page of its own. The first form starts with the section's default
// collection ticked (set on the Configurations page); "Add another" keeps the last funko's collections, tags and
// category for this visit only.
function Add() {
  const { collections } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const goBack = useGoBack();
  const defaultCollectionIds = collections
    .filter((collection) => collection.isDefault)
    .map((collection) => collection.id);
  const flow = useAddFlow({ categoryId: '', collectionIds: defaultCollectionIds, tagIds: [] });

  // Each step starts at the top.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [flow.step]);

  const title = STEP_TITLES[flow.step];
  const description = STEP_DESCRIPTIONS[flow.step];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader icon={SECTION_ICONS[SectionUtil.FUNKO]} title={title} description={description} onBack={goBack} />
      <AddSteps flow={flow} />
    </div>
  );
}

export default Add;
