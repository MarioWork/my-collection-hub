import type { FunkoApiModel } from '@app-types/models';
import { DEFAULT_FIRST_PAGE, SortingDirectionUtil } from '@app-types/utility';
import funkoService, { FunkoApiSortingFields } from '@services/funkoService/funkoService';
import { RECENT_FUNKOS_PAGE_SIZE } from '@utils/funkoUtils';

// The newest funkos, newest first: the Funko home's and the global Home's recent adds.
export async function getRecentFunkos(): Promise<FunkoApiModel[]> {
  const response = await funkoService.getFunkos({
    pagination: { page: DEFAULT_FIRST_PAGE, size: RECENT_FUNKOS_PAGE_SIZE },
    sortingField: FunkoApiSortingFields.CREATION_DATE,
    direction: SortingDirectionUtil.DESC,
  });

  return response.data;
}
