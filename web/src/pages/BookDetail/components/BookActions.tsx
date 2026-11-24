import { Pencil, Trash2 } from 'lucide-react';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryExportMenu from '@components/EntryExportMenu';
import IconButton from '@components/IconButton';
import LinkButton from '@components/LinkButton';

type Props = {
  bookId: number;
  bookName: string;
  onDelete: () => void;
};

const BOOKS_PATHS = sectionRoutesPaths(SectionUtil.BOOKS);

// Edit (its fields and images, over this page), Export (spreadsheet, CSV or JSON) and Delete (a confirm dialog).
function BookActions({ bookId, bookName, onDelete }: Props) {
  return (
    <>
      <LinkButton
        to={BOOKS_PATHS.entries.edit(String(bookId))}
        variant="outline"
        size="icon"
        aria-label={`Edit ${bookName}`}
      >
        <Pencil aria-hidden="true" />
      </LinkButton>
      <EntryExportMenu section={SectionUtil.BOOKS} entryId={bookId} entryName={bookName} />
      <IconButton aria-label={`Delete ${bookName}`} variant="ghost" onClick={onDelete}>
        <Trash2 aria-hidden="true" />
      </IconButton>
    </>
  );
}

export default BookActions;
