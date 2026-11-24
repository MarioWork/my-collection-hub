import { useEntryListParams } from '@hooks/useEntryListParams';
import { MEDIA_FILTER_FIELDS } from '../mediaListUtils';

// The title list's search, filters and sort in the URL: reading them, and changing one (which goes back to page 1).
export function useMediaListParams() {
  return useEntryListParams(MEDIA_FILTER_FIELDS);
}
