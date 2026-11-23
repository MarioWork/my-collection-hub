import type { SectionUtil } from '@app-types/utility';

export interface CategoryApiModel {
  id: number;
  section: SectionUtil;
  name: string;
  entryCount: number;
  createdAt: string;
  updatedAt: string;
}

export type CategoryId = CategoryApiModel['id'];
