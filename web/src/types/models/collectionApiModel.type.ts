import type { SectionUtil } from '@app-types/utility';

export interface CollectionApiModel {
  id: number;
  section: SectionUtil;
  name: string;
  notes: string | null;
  isDefault: boolean;
  // Owned and the Wishlist, built into every section: never deleted (renaming them is fine).
  isBuiltIn: boolean;
  itemCount: number;
  totalQuantity: number;
  totalSpentCents: number;
  createdAt: string;
  updatedAt: string;
}

export type CollectionId = CollectionApiModel['id'];
