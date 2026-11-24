import { Link } from 'react-router';
import type { CollectionItemApiModel } from '@app-types/models';
import { cn } from '@utils/classNameUtils';
import { entriesInCategoryPath } from '@utils/entryLinkUtils';
import { LINK_FOCUS_CLASS } from '@utils/focusUtils';
import { getEntryDetailsFacts } from '@utils/entryDetailsUtils';

type Props = {
  item: CollectionItemApiModel;
};

const SEPARATOR = ' · ';

// One line of the copy's entry: its section's facts ("#03 · Marvel Studios", "Sideshow · 1:4"), then its category as
// a link to the section's list of that category.
function ItemEntryFacts({ item: { entry, details } }: Props) {
  const facts = getEntryDetailsFacts(details).join(SEPARATOR);
  const hasBoth = facts.length > 0 && entry.category !== null;

  return (
    <p className="truncate text-xs text-muted-foreground">
      {facts}
      {hasBoth ? SEPARATOR : null}
      {entry.category ? (
        <Link
          viewTransition
          to={entriesInCategoryPath(entry.section, entry.category.id)}
          className={cn('underline-offset-4 hover:text-foreground hover:underline', LINK_FOCUS_CLASS)}
        >
          {entry.category.name}
        </Link>
      ) : null}
    </p>
  );
}

export default ItemEntryFacts;
