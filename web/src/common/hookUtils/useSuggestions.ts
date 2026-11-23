import { useEffect, useState } from 'react';
import type { SuggestApiModel } from '@app-types/models';
import { useDebounce } from '@hooks/useDebounce';
import suggestService from '@services/suggestService/suggestService';
import { LIVE_SECTIONS } from '@utils/sectionUtils';

type Answer = {
  query: string;
  suggestions: SuggestApiModel | null;
};

const MIN_QUERY_LENGTH = 1;
const NO_ANSWER: Answer = { query: '', suggestions: null };

// Type-ahead over /suggest, across every live section, for the search tab and the palette. A read outside a loader on
// purpose: it follows keystrokes, not the URL. Loading is derived: the answer on hand is for an older query.
export function useSuggestions(query: string) {
  const debounced = useDebounce(query).trim();
  const [answer, setAnswer] = useState<Answer>(NO_ANSWER);
  const isQueryLongEnough = debounced.length >= MIN_QUERY_LENGTH;
  const isLoading = isQueryLongEnough && answer.query !== debounced;

  useEffect(() => {
    let isStale = false;

    if (!isQueryLongEnough) return undefined;

    // A failed lookup is an answer too (no suggestions), so the field stops loading.
    async function fetchSuggestions() {
      let suggestions: SuggestApiModel | null = null;

      try {
        suggestions = await suggestService.getSuggestions(debounced, LIVE_SECTIONS);
      } catch {
        suggestions = null;
      }

      if (!isStale) setAnswer({ query: debounced, suggestions });
    }

    void fetchSuggestions();

    return () => {
      isStale = true;
    };
  }, [debounced, isQueryLongEnough]);

  return { suggestions: isQueryLongEnough ? answer.suggestions : null, isLoading, query: debounced };
}
