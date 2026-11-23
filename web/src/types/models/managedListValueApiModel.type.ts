import type { SectionUtil } from '@app-types/utility';

// One value of a list served by `/makers` or `/scales` (and the lists Books and Media add): its section and how many
// entries use it. A value in use cannot be deleted.
export interface ManagedListValueApiModel {
  id: number;
  section: SectionUtil;
  name: string;
  entryCount: number;
  createdAt: string;
  updatedAt: string;
}
