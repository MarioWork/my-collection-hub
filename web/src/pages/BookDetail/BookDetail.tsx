import { useState } from 'react';
import { Outlet, useLoaderData } from 'react-router';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import BackLink from '@components/BackLink';
import EntryCollectionToggles from '@components/EntryCollectionToggles';
import EntryDeleteDialog from '@components/EntryDeleteDialog';
import EntryGallery from '@components/EntryGallery';
import EntryMemberships from '@components/EntryMemberships';
import { useMobileChildPage } from '@hooks/useMobileChildPage';
import BookActions from './components/BookActions';
import BookSummary from './components/BookSummary';
import type { loader } from './bookDetailLoader';

const BOOKS_PATHS = sectionRoutesPaths(SectionUtil.BOOKS);

// A book's page, laid out like a funko's from the shared entry pieces: Back, then photos left and the summary and
// collections right (stacked on phones). Edit opens over it (its own page on phones).
function BookDetail() {
  const childPage = useMobileChildPage();
  const { book, collections, items } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // On phones Edit is its own page.
  if (childPage) return childPage;

  return (
    <div className="flex flex-col gap-4">
      <BackLink fallbackTo={BOOKS_PATHS.catalogue.BASE} />
      <div className="grid items-start gap-6 @3xl:grid-cols-[minmax(0,480px)_minmax(0,1fr)]">
        <EntryGallery entry={book} />
        <div className="flex flex-col gap-4 @3xl:max-h-[calc(100dvh-9rem)]">
          <BookSummary
            book={book}
            actions={
              <>
                <EntryCollectionToggles entryId={book.id} collections={collections} items={items} />
                <BookActions bookId={book.id} bookName={book.name} onDelete={() => setIsDeleteOpen(true)} />
              </>
            }
          />
          <EntryMemberships items={items} />
        </div>
      </div>
      <EntryDeleteDialog entry={book} items={items} isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} />
      <Outlet />
    </div>
  );
}

export default BookDetail;
