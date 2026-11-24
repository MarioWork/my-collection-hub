import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import type { SuggestEntryApiModel } from '@app-types/models';
import type { SectionUtil } from '@app-types/utility';
import { entriesMatchingPath } from '@utils/entryLinkUtils';
import { SECTION_ENTRY_LABELS } from '@utils/sectionUtils';
import SectionGroupRow from './SectionGroupRow';

type Props = {
  section: SectionUtil;
  query: string;
  entries: SuggestEntryApiModel[];
  onPick?: () => void;
};

// One section's hits (Funkos, Statues, Books...), the heading carrying the way into that section's list searched for
// the query; the rows are only the first few. Nothing at all when the section has none.
function SectionGroup({ section, query, entries, onPick }: Props) {
  const heading = SECTION_ENTRY_LABELS[section];

  if (entries.length === 0) return null;

  return (
    <section aria-label={heading} className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2 px-2">
        <h2 className="text-xs font-medium text-muted-foreground uppercase">{heading}</h2>
        <Link
          viewTransition
          to={entriesMatchingPath(section, query)}
          onClick={onPick}
          className="flex min-h-11 items-center gap-1 rounded-md text-xs font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          All {heading.toLowerCase()} matching &ldquo;{query}&rdquo;
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </div>
      <ul className="flex flex-col">
        {entries.map((entry) => (
          <li key={entry.id}>
            <SectionGroupRow entry={entry} onPick={onPick} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default SectionGroup;
