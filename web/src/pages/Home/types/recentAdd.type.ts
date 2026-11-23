import type { FunkoApiModel, StatueApiModel } from '@app-types/models';
import type { SectionUtil } from '@app-types/utility';

type RecentFunkoAdd = {
  section: typeof SectionUtil.FUNKO;
  id: number;
  createdAt: string;
  funko: FunkoApiModel;
};

type RecentStatueAdd = {
  section: typeof SectionUtil.STATUES;
  id: number;
  createdAt: string;
  statue: StatueApiModel;
};

// One entry on the Home page's recent adds, from any live section. Each section adds its own member, carrying what
// its card shows: a funko for Funko, a statue for Statues.
export type RecentAdd = RecentFunkoAdd | RecentStatueAdd;
