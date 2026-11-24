import { useEntryListParams } from '@hooks/useEntryListParams';
import { LEGO_SET_FILTER_FIELDS } from '../legoSetListUtils';

// The set list's search, filters and sort in the URL: reading them, and changing one (which goes back to page 1).
export function useLegoSetListParams() {
  return useEntryListParams(LEGO_SET_FILTER_FIELDS);
}
