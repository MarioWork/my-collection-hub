import { useLoaderData } from 'react-router';
import { BookOpen } from 'lucide-react';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import AddFab from '@components/AddFab';
import EntryResultsGrid from '@components/EntryResultsGrid';
import LinkButton from '@components/LinkButton';
import ListPagination from '@components/ListPagination';
import PageHeader from '@components/PageHeader';
import { useIsRefreshing } from '@hooks/useIsRefreshing';
import { bookCardDetails } from '@utils/bookUtils';
import { cn } from '@utils/classNameUtils';
import { DIMMABLE_CLASS, DIMMED_CLASS } from '@utils/motionUtils';
import { SECTION_ICONS } from '@utils/navigationUtils';
import BookListEmpty from './components/BookListEmpty';
import BookListToolbar from './components/BookListToolbar';
import { useBookListParams } from './hooks/useBookListParams';
import type { loader } from './bookListLoader';

const BOOKS_PATHS = sectionRoutesPaths(SectionUtil.BOOKS);

// The Books list: search, a filter per field (category, collection, author, series, format, tag, images), the
// shared sorts (best match, name, date added, category), the books as an image grid, and pages.
function BookList() {
  const { booksResponse, page, pageSize } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { isFiltered, clearFilters } = useBookListParams();
  const isRefreshing = useIsRefreshing();
  const books = booksResponse.data;
  const total = booksResponse.totalResultNumber;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={SECTION_ICONS[SectionUtil.BOOKS]}
        title="Books"
        description={isFiltered ? `${total} matching` : `${total} in your collections`}
        actions={
          <LinkButton to={BOOKS_PATHS.ADD} aria-label="New book">
            <BookOpen data-icon="inline-start" aria-hidden="true" />
            New
          </LinkButton>
        }
      >
        <BookListToolbar />
      </PageHeader>
      <div
        aria-busy={isRefreshing}
        className={cn(
          'flex flex-col gap-4 rounded-xl border bg-card p-4',
          DIMMABLE_CLASS,
          isRefreshing && DIMMED_CLASS,
        )}
      >
        {books.length === 0 ? (
          <BookListEmpty isFiltered={isFiltered} onClearFilters={clearFilters} />
        ) : (
          <EntryResultsGrid
            label="Books"
            entries={books}
            pathOf={(book) => BOOKS_PATHS.entries.detail(String(book.id))}
            detailsOf={bookCardDetails}
          />
        )}
        <ListPagination page={page} size={pageSize} total={total} />
      </div>
      <AddFab to={BOOKS_PATHS.ADD} label="Add book" />
    </div>
  );
}

export default BookList;
