import { Link } from 'react-router';
import type { EntrySummaryApiModel } from '@app-types/models';
import type { SectionUtil } from '@app-types/utility';
import EntryImage from '@components/EntryImage';
import { entryDetailPath } from '@utils/entryLinkUtils';
import { SECTION_ENTRY_LABELS } from '@utils/sectionUtils';
import { RESULT_LINK_CLASS } from '../searchResultsUtils';

type Props = {
  section: SectionUtil;
  entries: EntrySummaryApiModel[];
  onPick?: () => void;
};

const THUMB_SIZES = '40px';

// One other section's hits (Statues, Books...): photo, name and category, each opening its own page. Nothing at all
// when the section has none.
function EntryGroup({ section, entries, onPick }: Props) {
  const heading = SECTION_ENTRY_LABELS[section];

  if (entries.length === 0) return null;

  return (
    <section aria-label={heading} className="flex flex-col gap-1">
      <h2 className="px-2 text-xs font-medium text-muted-foreground uppercase">{heading}</h2>
      <ul className="flex flex-col">
        {entries.map((entry) => (
          <li key={entry.id}>
            <Link viewTransition to={entryDetailPath(entry)} onClick={onPick} className={RESULT_LINK_CLASS}>
              <EntryImage image={entry.primaryImage} alt="" sizes={THUMB_SIZES} className="aspect-3/4 w-8 rounded-sm" />
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-medium">{entry.name}</span>
                {entry.category ? (
                  <span className="truncate text-xs text-muted-foreground">{entry.category.name}</span>
                ) : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default EntryGroup;
