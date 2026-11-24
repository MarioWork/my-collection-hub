import { Link } from 'react-router';
import type { SuggestEntryApiModel } from '@app-types/models';
import EntryImage from '@components/EntryImage';
import { entryDetailPath } from '@utils/entryLinkUtils';
import { RESULT_LINK_CLASS, suggestEntryDetailLine } from '../searchResultsUtils';

type Props = {
  entry: SuggestEntryApiModel;
  onPick?: () => void;
};

const THUMB_SIZES = '40px';

// One hit: image, name and its section's details, opening its own page.
function SectionGroupRow({ entry, onPick }: Props) {
  const detailLine = suggestEntryDetailLine(entry);

  return (
    <Link viewTransition to={entryDetailPath(entry)} onClick={onPick} className={RESULT_LINK_CLASS}>
      <EntryImage image={entry.primaryImage} alt="" sizes={THUMB_SIZES} className="aspect-3/4 w-8 rounded-sm" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-medium">{entry.name}</span>
        {detailLine ? <span className="truncate text-xs text-muted-foreground">{detailLine}</span> : null}
      </span>
    </Link>
  );
}

export default SectionGroupRow;
