import { useEffect } from 'react';
import { useLoaderData } from 'react-router';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import PageHeader from '@components/PageHeader';
import { SECTION_ICONS } from '@utils/navigationUtils';
import { useAddDestination } from '@hooks/useAddDestination';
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

// The form → saved card → next one. Always a page of its own. The collections and tags picked are remembered for
// the next funko.
function Add() {
  const { collections, tags } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const goBack = useGoBack();
  const destinationState = useAddDestination({ collections, tags });
  const flow = useAddFlow({
    rememberDestination: destinationState.remember,
    rememberCategory: destinationState.rememberCategory,
  });

  // Each step starts at the top.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [flow.step]);

  const title = STEP_TITLES[flow.step];
  const description = STEP_DESCRIPTIONS[flow.step];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader icon={SECTION_ICONS[SectionUtil.FUNKO]} title={title} description={description} onBack={goBack} />
      <AddSteps flow={flow} destinationState={destinationState} />
    </div>
  );
}

export default Add;
