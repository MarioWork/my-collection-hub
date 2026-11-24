import type { ExportScopeUtil } from '@app-types/utility';

export type ManageRow = {
  id: number;
  name: string;
  notes: string | null;
  // "12 funkos", "3 items": what the row is attached to.
  meta: string;
  isDeletable: boolean;
  // What its Export menu downloads the entries of (the row's id within it, in the page's section);
  // `exportDisabledReason` says why there is nothing to export yet.
  entryExportScope: ExportScopeUtil;
  exportDisabledReason?: string;
  deleteDescription: string;
};
