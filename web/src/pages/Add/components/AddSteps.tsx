import type { ReactNode } from 'react';
import type { useAddDestination } from '@hooks/useAddDestination';
import { cn } from '@utils/classNameUtils';
import { ENTER_UP_CLASS } from '@utils/motionUtils';
import { AddStepUtil } from '../addUtils';
import type { useAddFlow } from '../hooks/useAddFlow';
import AddFunkoForm from './AddFunkoForm';
import SavedCard from './SavedCard';

type Props = {
  flow: ReturnType<typeof useAddFlow>;
  destinationState: ReturnType<typeof useAddDestination>;
};

type SavedStepProps = Pick<Props, 'flow'>;

// The form step: a fresh form, filled with where the last funko went.
function FormStep({ flow, destinationState }: Props) {
  return (
    <AddFunkoForm
      key={flow.formKey}
      initialValues={{ categoryId: destinationState.lastCategoryId }}
      initialCollectionIds={destinationState.destination.collectionIds}
      initialTagIds={destinationState.destination.tagIds}
      isSubmitting={flow.isSubmitting}
      errorMessage={flow.failure?.message}
      existingFunkoId={flow.failure?.existingId}
      onSubmit={(submission) => void flow.submitCreate(submission)}
    />
  );
}

// The saved step: the saved card, once there is one.
function SavedStep({ flow }: SavedStepProps) {
  if (!flow.saved) return null;

  return <SavedCard result={flow.saved} onAddAnother={flow.addAnother} />;
}

// What the Add flow shows at each step: the form, then the saved card.
const STEP_MAP: Record<AddStepUtil, (props: Props) => ReactNode> = {
  [AddStepUtil.FORM]: FormStep,
  [AddStepUtil.SAVED]: SavedStep,
};

// Each step rises in as the last one goes, so form → saved reads as one flow instead of a swap.
// Keyed by the form too: "Add another" starts a fresh form and plays it again.
function AddSteps({ flow, destinationState }: Props) {
  const stepKey = `${flow.step}-${flow.formKey}`;
  const CurrentStep = STEP_MAP[flow.step];

  return (
    <div key={stepKey} className={cn('flex flex-col gap-4', ENTER_UP_CLASS)}>
      <CurrentStep flow={flow} destinationState={destinationState} />
    </div>
  );
}

export default AddSteps;
