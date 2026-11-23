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

// What the Add flow shows at each step: the form, then the saved card.
function CurrentStep({ flow, destinationState }: Props) {
  if (flow.step === AddStepUtil.FORM) {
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

  if (flow.step === AddStepUtil.SAVED && flow.saved) {
    return <SavedCard result={flow.saved} onAddAnother={flow.addAnother} />;
  }

  return null;
}

// Each step rises in as the last one goes, so form → saved reads as one flow instead of a swap.
// Keyed by the form too: "Add another" starts a fresh form and plays it again.
function AddSteps({ flow, destinationState }: Props) {
  const stepKey = `${flow.step}-${flow.formKey}`;

  return (
    <div key={stepKey} className={cn('flex flex-col gap-4', ENTER_UP_CLASS)}>
      <CurrentStep flow={flow} destinationState={destinationState} />
    </div>
  );
}

export default AddSteps;
