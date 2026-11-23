import type { SectionUtil } from '@app-types/utility';

export interface TagApiModel {
  id: number;
  section: SectionUtil;
  name: string;
  notes: string | null;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
}

export type TagId = TagApiModel['id'];
