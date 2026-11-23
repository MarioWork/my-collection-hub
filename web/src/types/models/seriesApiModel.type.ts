import type { SectionUtil } from '@app-types/utility';

export interface SeriesApiModel {
  id: number;
  section: SectionUtil;
  name: string;
  funkoCount: number;
  createdAt: string;
  updatedAt: string;
}

export type SeriesId = SeriesApiModel['id'];
