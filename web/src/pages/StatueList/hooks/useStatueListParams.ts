import { useEntryListParams } from '@hooks/useEntryListParams';
import { STATUE_FILTER_FIELDS } from '../statueListUtils';

// The statue list's search, filters and sort in the URL: reading them, and changing one (which goes back to page 1).
export function useStatueListParams() {
  return useEntryListParams(STATUE_FILTER_FIELDS);
}
