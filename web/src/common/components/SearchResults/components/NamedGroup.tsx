import { Link } from 'react-router';
import { SECTION_LABELS } from '@utils/sectionUtils';
import { RESULT_LINK_CLASS, type SearchGroup } from '../searchResultsUtils';

type Props = {
  group: SearchGroup;
  onPick?: () => void;
};

// A category, series, collection or tag hit, saying the section it belongs to (a name can be in several).
function NamedGroup({ group, onPick }: Props) {
  if (group.entries.length === 0) return null;

  return (
    <section aria-label={group.heading} className="flex flex-col gap-1">
      <h2 className="px-2 text-xs font-medium text-muted-foreground uppercase">{group.heading}</h2>
      <ul className="flex flex-col">
        {group.entries.map((entry) => (
          <li key={entry.id}>
            {/* The label reads "Pop! Marvel, Funko"; the two spans alone would run together as "Pop! MarvelFunko". */}
            <Link
              viewTransition
              to={group.toPath(entry)}
              onClick={onPick}
              aria-label={`${entry.name}, ${SECTION_LABELS[entry.section]}`}
              className={RESULT_LINK_CLASS}
            >
              <span className="min-w-0 truncate">{entry.name}</span>
              <span className="ml-auto shrink-0 text-xs text-muted-foreground">{SECTION_LABELS[entry.section]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default NamedGroup;
