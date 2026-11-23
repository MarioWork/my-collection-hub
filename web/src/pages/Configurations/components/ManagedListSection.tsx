import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ManagedValueApiModel } from '@app-types/models';
import type { ManagedListUtil } from '@app-types/utility';
import LinkButton from '@components/LinkButton';
import ListExportMenu from '@components/ListExportMenu';
import ManageList from '@components/ManageList';
import { useSection } from '@hooks/useSection';
import { useSectionPaths } from '@hooks/useSectionPaths';
import { reasonWhen } from '@utils/disabledReasonUtils';
import { managedListCopy, toManagedRow } from '../configurationsUtils';

type Props = {
  kind: ManagedListUtil;
  values: ManagedValueApiModel[];
};

type TitleProps = {
  icon: LucideIcon;
  headingId: string;
  title: string;
  description: string;
};

// The list's name and what it holds.
function ManagedListTitle({ icon: Icon, headingId, title, description }: TitleProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <h2 id={headingId} className="flex items-center gap-2 text-lg font-semibold">
        <Icon className="size-5 text-muted-foreground" aria-hidden="true" />
        {title}
      </h2>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

type HeaderProps = {
  icon: LucideIcon;
  headingId: string;
  title: string;
  description: string;
  actions: ReactNode;
};

// The list's title and what it holds, with its New and Export beside them.
function ManagedListSectionHeader({ icon, headingId, title, description, actions }: HeaderProps) {
  return (
    <div className="flex flex-wrap items-start gap-3">
      <ManagedListTitle icon={icon} headingId={headingId} title={title} description={description} />
      <div className="flex items-center gap-2">{actions}</div>
    </div>
  );
}

// One managed list on the Configurations page: its heading with New and Export, then the values with inline rename
// and delete. The page holds several, so each is a titled region of its own.
function ManagedListSection({ kind, values }: Props) {
  const section = useSection();
  const { configurations } = useSectionPaths();
  const copy = managedListCopy(section, kind);
  const headingId = `${kind}-heading`;
  const isEmpty = values.length === 0;

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <ManagedListSectionHeader
        icon={copy.icon}
        headingId={headingId}
        title={copy.title}
        description={copy.description}
        actions={
          <>
            <LinkButton to={configurations.add(kind)} aria-label={`New ${copy.noun}`}>
              <copy.icon data-icon="inline-start" aria-hidden="true" />
              New
            </LinkButton>
            {copy.exportKind ? (
              <ListExportMenu
                kind={copy.exportKind}
                noun={copy.pluralNoun}
                disabledReason={reasonWhen(isEmpty, `No ${copy.pluralNoun} to export yet.`)}
              />
            ) : null}
          </>
        }
      />
      <ManageList
        rows={values.map((value) => toManagedRow(value, copy, section))}
        noun={copy.noun}
        hasNotes={false}
        rowPath={(valueId) => configurations.value(kind, valueId)}
        emptyTitle={copy.emptyTitle}
        emptyDescription={copy.emptyDescription}
      />
    </section>
  );
}

export default ManagedListSection;
