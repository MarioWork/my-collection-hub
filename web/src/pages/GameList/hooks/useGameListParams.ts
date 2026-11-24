import { useEntryListParams } from '@hooks/useEntryListParams';
import { GAME_FILTER_FIELDS } from '../gameListUtils';

// The game list's search, filters and sort in the URL: reading them, and changing one (which goes back to page 1).
export function useGameListParams() {
  return useEntryListParams(GAME_FILTER_FIELDS);
}
