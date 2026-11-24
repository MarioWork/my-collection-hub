import { useEffect } from 'react';
import type { FetcherWithComponents } from 'react-router';
import type { JSONResponseUtil } from '@app-types/utility';
import { isLastCopyFailure } from '@utils/lastCopyUtils';

// When a fetcher's removal settles as the API's 409 LAST_COPY (the page thought the entry had another copy, but it
// was stale), asks the page to offer deleting the entry instead, once per answer.
export function useLastCopyRefusal(
  fetcher: FetcherWithComponents<JSONResponseUtil<unknown>>,
  onLastCopy: () => void,
): void {
  const { data, state } = fetcher;

  useEffect(() => {
    const isRefused = state === 'idle' && isLastCopyFailure(data);

    if (isRefused) onLastCopy();
    // Fires once per settled answer: `data` is a new object each time the fetcher resolves.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, state]);
}
