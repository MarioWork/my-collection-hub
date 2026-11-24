import type { LucideIcon } from 'lucide-react';
import type { ExportListKindUtil, ExportScopeUtil } from '@app-types/utility';

// Everything the Configurations page says about one managed list, and what it exports: the whole list, and each
// value's entries.
export type ManagedListCopy = {
  icon: LucideIcon;
  title: string;
  description: string;
  // "category" and "categories": in the labels, the ids and the export menu.
  noun: string;
  pluralNoun: string;
  // Under the New form's title.
  addDescription: string;
  emptyTitle: string;
  emptyDescription: string;
  deleteDescription: string;
  exportKind: ExportListKindUtil;
  entryExportScope: ExportScopeUtil;
};
