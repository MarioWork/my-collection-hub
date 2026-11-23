import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ExportListKindUtil } from '@app-types/utility';
import LinkButton from '@components/LinkButton';
import ListExportMenu from '@components/ListExportMenu';
import ManageList, { type ManageRow } from '@components/ManageList';
import { reasonWhen } from '@utils/disabledReasonUtils';

type Props = {
  icon: LucideIcon;
  title: string;
  description: string;
  // "category" and "categories": in the labels, the ids and the export menu.
  noun: string;
  pluralNoun: string;
  exportKind: ExportListKindUtil;
  rows: ManageRow[];
  rowPath: (id: string) => string;
  // The routed New form, opened over the page.
  addPath: string;
  emptyTitle: string;
  emptyDescription: string;
};

type HeaderProps = {
  icon: LucideIcon;
  headingId: string;
  title: string;
  description: string;
  actions: ReactNode;
};

// The list's title and what it holds, with its New and Export beside them.
function ManageListSectionHeader({ icon: Icon, headingId, title, description, actions }: HeaderProps) {
  return (
    <div className="flex flex-wrap items-start gap-3">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h2 id={headingId} className="flex items-center gap-2 text-lg font-semibold">
          <Icon className="size-5 text-muted-foreground" aria-hidden="true" />
          {title}
        </h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="flex items-center gap-2">{actions}</div>
    </div>
  );
}

// One managed list on the Configurations page: its heading with New and Export, then the list with inline rename and
// delete. The page holds several, so each is a titled region of its own.
function ManageListSection({
  icon: Icon,
  title,
  description,
  noun,
  pluralNoun,
  exportKind,
  rows,
  rowPath,
  addPath,
  emptyTitle,
  emptyDescription,
}: Props) {
  const headingId = `${pluralNoun}-heading`;
  const isEmpty = rows.length === 0;

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <ManageListSectionHeader
        icon={Icon}
        headingId={headingId}
        title={title}
        description={description}
        actions={
          <>
            <LinkButton to={addPath} aria-label={`New ${noun}`}>
              <Icon data-icon="inline-start" aria-hidden="true" />
              New
            </LinkButton>
            <ListExportMenu
              kind={exportKind}
              noun={pluralNoun}
              disabledReason={reasonWhen(isEmpty, `No ${pluralNoun} to export yet.`)}
            />
          </>
        }
      />
      <ManageList
        rows={rows}
        noun={noun}
        hasNotes={false}
        rowPath={rowPath}
        emptyTitle={emptyTitle}
        emptyDescription={emptyDescription}
      />
    </section>
  );
}

export default ManageListSection;
