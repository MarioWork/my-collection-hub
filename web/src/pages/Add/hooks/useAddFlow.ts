import { useState } from 'react';
import { useFetcher } from 'react-router';
import { HttpVerbsUtil } from '@app-types/utility';
import { type AddDestination } from '@utils/addDestinationUtils';
import { createFormData } from '@utils/formDataUtils';
import { prepareUpload } from '@utils/pendingImageUtils';
import type { AddActionData } from '../addActions';
import type { AddFunkoSubmission } from '../components/AddFunkoForm/types';
import { AddStepUtil } from '../addUtils';

type Options = {
  rememberDestination: (destination: AddDestination) => void;
  rememberCategory: (categoryId: string) => void;
};

const MULTIPART = 'multipart/form-data';

// The add flow's steps and writes. The page only renders what this hands back.
export function useAddFlow({ rememberDestination, rememberCategory }: Options) {
  const fetcher = useFetcher<AddActionData>();
  const [step, setStep] = useState<AddStepUtil>(AddStepUtil.FORM);
  // A new key gives a fresh, empty form ("Add another").
  const [formKey, setFormKey] = useState(0);
  const [isPreparing, setIsPreparing] = useState(false);
  const [lastSettled, setLastSettled] = useState<AddActionData | undefined>(undefined);

  // A settled, successful write moves to the saved card. Derived during render, keyed on the data object.
  if (fetcher.state === 'idle' && fetcher.data && fetcher.data !== lastSettled) {
    setLastSettled(fetcher.data);
    if (fetcher.data.success) setStep(AddStepUtil.SAVED);
  }

  const addAnother = () => {
    setFormKey((key) => key + 1);
    setStep(AddStepUtil.FORM);
  };

  // One request: the funko, its item in each chosen collection, and the images (resized on the device first).
  // The collections and the first item's tags are remembered as the starting point for the next funko.
  const submitCreate = async ({ funko, items, images }: AddFunkoSubmission) => {
    rememberCategory(String(funko.categoryId));
    rememberDestination({
      collectionIds: items.map((item) => item.collectionId),
      tagIds: items[0]?.tagIds ?? [],
    });
    setIsPreparing(true);

    const body = await prepareUpload(images);
    const fields = createFormData({ funko, items });

    setIsPreparing(false);
    fields.forEach((value, key) => body.append(key, value));

    await fetcher.submit(body, { method: HttpVerbsUtil.POST, encType: MULTIPART });
  };

  return {
    step,
    formKey,
    isSubmitting: isPreparing || fetcher.state !== 'idle',
    failure: fetcher.data?.success === false ? fetcher.data.error : undefined,
    saved: lastSettled?.success ? lastSettled.data : undefined,
    addAnother,
    submitCreate,
  };
}
