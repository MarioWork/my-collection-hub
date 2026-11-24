import { useState } from 'react';
import { useFetcher } from 'react-router';
import { HttpVerbsUtil } from '@app-types/utility';
import { createFormData } from '@utils/formDataUtils';
import { prepareUpload } from '@utils/pendingImageUtils';
import type { AddActionData } from '../addActions';
import type { AddFunkoSubmission } from '../components/AddFunkoForm/types';
import { AddStepUtil, type AddFormStart } from '../addUtils';

const MULTIPART = 'multipart/form-data';

// The add flow's steps and writes. The page only renders what this hands back. The first form starts from
// `firstStart` (the section's default collection); each "Add another" from the funko just sent.
export function useAddFlow(firstStart: AddFormStart) {
  const fetcher = useFetcher<AddActionData>();
  const [step, setStep] = useState<AddStepUtil>(AddStepUtil.FORM);
  // A new key gives a fresh, empty form ("Add another").
  const [formKey, setFormKey] = useState(0);
  const [isPreparing, setIsPreparing] = useState(false);
  const [lastSettled, setLastSettled] = useState<AddActionData | undefined>(undefined);
  const [lastSent, setLastSent] = useState<AddFormStart | undefined>(undefined);

  // A settled, successful write moves to the saved card. Derived during render, keyed on the data object.
  if (fetcher.state === 'idle' && fetcher.data && fetcher.data !== lastSettled) {
    setLastSettled(fetcher.data);
    if (fetcher.data.success) setStep(AddStepUtil.SAVED);
  }

  const addAnother = () => {
    setFormKey((key) => key + 1);
    setStep(AddStepUtil.FORM);
  };

  // One submission: the funko, the collections it goes in with what each copy holds, and the images (resized on the
  // device first).
  const submitCreate = async ({ funko, collectionIds, copy, images }: AddFunkoSubmission) => {
    setLastSent({ categoryId: String(funko.categoryId), collectionIds, tagIds: copy.tagIds ?? [] });
    setIsPreparing(true);

    const body = await prepareUpload(images);
    const fields = createFormData({ funko, collectionIds, copy });

    setIsPreparing(false);
    fields.forEach((value, key) => body.append(key, value));

    await fetcher.submit(body, { method: HttpVerbsUtil.POST, encType: MULTIPART });
  };

  return {
    step,
    formKey,
    formStart: lastSent ?? firstStart,
    isSubmitting: isPreparing || fetcher.state !== 'idle',
    failure: fetcher.data?.success === false ? fetcher.data.error : undefined,
    saved: lastSettled?.success ? lastSettled.data : undefined,
    addAnother,
    submitCreate,
  };
}
