import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ManagedValueApiModel } from '@app-types/models';
import type { ManagedListUtil } from '@app-types/utility';
import LinkButton from '@components/LinkButton';
import ListExportMenu from '@components/ListExportMenu';
import ManageList from '@components/ManageList';
import { Button } from '@components/ui/button';
import { useSection } from '@hooks/useSection';
import { useSectionPaths } from '@hooks/useSectionPaths';
import { reasonWhen } from '@utils/disabledReasonUtils';
import { managedListCopy, toManagedRow } from '../configurationsUtils';
import { FOLDED_VALUE_COUNT, useShowMoreValues } from '../hooks/useShowMoreValues';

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

type ShowMoreProps = {
  isExpanded: boolean;
  total: number;
  pluralNoun: string;
  onToggle: () => void;
};

// Unfolds a long list to every value, or folds it back to the first few.
function ShowMoreButton({ isExpanded, total, pluralNoun, onToggle }: ShowMoreProps) {
  return (
    <Button variant="ghost" className="self-start" aria-expanded={isExpanded} onClick={onToggle}>
      {isExpanded ? 'Show less' : `Show all ${total} ${pluralNoun}`}
    </Button>
  );
}

// One managed list on the Configurations page: its heading with New and Export, then the values with inline rename
// and delete, folded to the first few with a toggle for the rest. The page holds several, so each is a titled region of its own.
function ManagedListSection({ kind, values }: Props) {
  const section = useSection();
  const { configurations } = useSectionPaths();
  const copy = managedListCopy(section, kind);
  const headingId = `${kind}-heading`;
  const isEmpty = values.length === 0;
  const { visibleValues, isExpanded, toggle } = useShowMoreValues(`${section}:${kind}`, values);
  const isLong = values.length > FOLDED_VALUE_COUNT;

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
            <ListExportMenu
              kind={copy.exportKind}
              noun={copy.pluralNoun}
              disabledReason={reasonWhen(isEmpty, `No ${copy.pluralNoun} to export yet.`)}
            />
          </>
        }
      />
      <ManageList
        rows={visibleValues.map((value) => toManagedRow(value, copy, section))}
        noun={copy.noun}
        hasNotes={false}
        rowPath={(valueId) => configurations.value(kind, valueId)}
        emptyTitle={copy.emptyTitle}
        emptyDescription={copy.emptyDescription}
      />
      {isLong ? (
        <ShowMoreButton isExpanded={isExpanded} total={values.length} pluralNoun={copy.pluralNoun} onToggle={toggle} />
      ) : null}
    </section>
  );
}

export default ManagedListSection;
