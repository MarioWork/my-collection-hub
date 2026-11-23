import type { LucideIcon } from 'lucide-react';
import type { ExportFunkosScopeUtil, ExportListKindUtil } from '@app-types/utility';

// Everything the Configurations page says about one managed list, and what it exports. A list with no export (a
// statue's maker, every list outside Funko for now) leaves both export fields out.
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
  exportKind?: ExportListKindUtil;
  exportScope?: ExportFunkosScopeUtil;
};
