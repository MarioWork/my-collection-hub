import { Outlet, useLoaderData } from 'react-router';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import BackLink from '@components/BackLink';
import EntryCollectionToggles from '@components/EntryCollectionToggles';
import EntryDeleteDialog from '@components/EntryDeleteDialog';
import EntryDetailColumns from '@components/EntryDetailColumns';
import { useEntryDeleteDialog } from '@hooks/useEntryDeleteDialog';
import { useMobileChildPage } from '@hooks/useMobileChildPage';
import BookActions from './components/BookActions';
import BookSummary from './components/BookSummary';
import type { loader } from './bookDetailLoader';

const BOOKS_PATHS = sectionRoutesPaths(SectionUtil.BOOKS);

// A book's page, laid out like every entry's: Back, then images left and the summary and collections right (stacked
// on phones). Edit opens over it (its own page on phones).
function BookDetail() {
  const childPage = useMobileChildPage();
  const { book, collections, items } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const deleteDialog = useEntryDeleteDialog();

  // On phones Edit is its own page.
  if (childPage) return childPage;

  const summary = (
    <BookSummary
      book={book}
      actions={
        <>
          <EntryCollectionToggles
            entryId={book.id}
            collections={collections}
            items={items}
            onLastCopy={deleteDialog.openLastCopy}
          />
          <BookActions bookId={book.id} bookName={book.name} onDelete={deleteDialog.openDelete} />
        </>
      }
    />
  );

  return (
    <div className="flex flex-col gap-4">
      <BackLink fallbackTo={BOOKS_PATHS.entries.BASE} />
      <EntryDetailColumns entry={book} items={items} summary={summary} onLastCopy={deleteDialog.openLastCopy} />
      <EntryDeleteDialog
        entry={book}
        isOpen={deleteDialog.isOpen}
        isLastCopy={deleteDialog.isLastCopy}
        onClose={deleteDialog.close}
      />
      <Outlet />
    </div>
  );
}

export default BookDetail;
