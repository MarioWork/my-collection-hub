import { useEntryListParams } from '@hooks/useEntryListParams';
import { BOOK_FILTER_FIELDS } from '../bookListUtils';

// The book list's search, filters and sort in the URL: reading them, and changing one (which goes back to page 1).
export function useBookListParams() {
  return useEntryListParams(BOOK_FILTER_FIELDS);
}
