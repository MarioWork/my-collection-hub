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

// The form → saved card → next one. Always a page of its own. Each form starts with the section's default
// collection ticked (set on the Configurations page).
function Add() {
  const { collections } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const goBack = useGoBack();
  const flow = useAddFlow();
  const defaultCollectionIds = collections
    .filter((collection) => collection.isDefault)
    .map((collection) => collection.id);

  // Each step starts at the top.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [flow.step]);

  const title = STEP_TITLES[flow.step];
  const description = STEP_DESCRIPTIONS[flow.step];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader icon={SECTION_ICONS[SectionUtil.FUNKO]} title={title} description={description} onBack={goBack} />
      <AddSteps flow={flow} defaultCollectionIds={defaultCollectionIds} />
    </div>
  );
}

export default Add;
