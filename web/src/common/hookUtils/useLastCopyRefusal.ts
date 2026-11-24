import { useState } from 'react';
import type { FetcherWithComponents } from 'react-router';
import type { JSONResponseUtil } from '@app-types/utility';
import { isLastCopyFailure } from '@utils/lastCopyUtils';

// Whether a fetcher's removal settled as the API's 409 LAST_COPY (the page thought the entry had another copy, but
// it was stale), until the question it raises is dismissed. Derived during render, keyed on the settled answer.
export function useLastCopyRefusal(fetcher: FetcherWithComponents<JSONResponseUtil<unknown>>) {
  const [lastSettled, setLastSettled] = useState<JSONResponseUtil<unknown> | undefined>(undefined);
  const [isLastCopyRefused, setIsLastCopyRefused] = useState(false);

  if (fetcher.state === 'idle' && fetcher.data !== lastSettled) {
    setLastSettled(fetcher.data);
    setIsLastCopyRefused(isLastCopyFailure(fetcher.data));
  }

  return { isLastCopyRefused, dismissLastCopyRefusal: () => setIsLastCopyRefused(false) };
}
