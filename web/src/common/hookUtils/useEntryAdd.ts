import { useState } from 'react';
import { useFetcher } from 'react-router';
import type { CollectionApiModel, CollectionId } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil } from '@app-types/utility';
import { createFormData } from '@utils/formDataUtils';
import type { NewEntryFormData } from '@utils/entryRouteActions';

// The write behind every section's Add page but Funko's: which collections the new entry goes in (the section's
// default ticked to start with) and one Save that sends the entry's fields with them. With no collection ticked
// nothing is sent; the form says why under the boxes.
export function useEntryAdd(collections: CollectionApiModel[]) {
  const fetcher = useFetcher<JSONResponseUtil>();
  const defaultIds = collections.filter((collection) => collection.isDefault).map((collection) => collection.id);
  const [collectionIds, setCollectionIds] = useState<CollectionId[]>(defaultIds);

  const submitEntry = <Fields extends object>(entry: Fields) => {
    const hasCollection = collectionIds.length > 0;

    if (!hasCollection) return;

    const formData: NewEntryFormData<Fields> = { entry, collectionIds };

    void fetcher.submit(createFormData(formData), { method: HttpVerbsUtil.POST });
  };

  return {
    collectionIds,
    setCollectionIds,
    submitEntry,
    isSubmitting: fetcher.state !== 'idle',
    failure: fetcher.data?.success === false ? fetcher.data.error : undefined,
  };
}
