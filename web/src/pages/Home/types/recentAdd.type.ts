import type { FunkoApiModel } from '@app-types/models';
import type { SectionUtil } from '@app-types/utility';

// One entry on the Home page's recent adds, from any live section. Each section adds its own member, carrying what
// its card shows: a funko for Funko.
export type RecentAdd = {
  section: typeof SectionUtil.FUNKO;
  id: number;
  createdAt: string;
  funko: FunkoApiModel;
};
