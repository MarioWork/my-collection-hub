import { useLoaderData } from 'react-router';
import { BookOpen } from 'lucide-react';
import { EntryGridDensityUtil, SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import AddFab from '@components/AddFab';
import EmptyState from '@components/EmptyState';
import EntryCard from '@components/EntryCard';
import EntryGrid from '@components/EntryGrid';
import LinkButton from '@components/LinkButton';
import ListPagination from '@components/ListPagination';
import PageHeader from '@components/PageHeader';
import { Button } from '@components/ui/button';
import { useIsRefreshing } from '@hooks/useIsRefreshing';
import { bookSeriesLine } from '@utils/bookUtils';
import { cn } from '@utils/classNameUtils';
import { DIMMABLE_CLASS, DIMMED_CLASS } from '@utils/motionUtils';
import { SECTION_ICONS } from '@utils/navigationUtils';
import BookListToolbar from './components/BookListToolbar';
import { useBookListParams } from './hooks/useBookListParams';
import type { loader } from './bookListLoader';

const BOOKS_PATHS = sectionRoutesPaths(SectionUtil.BOOKS);

type EmptyProps = {
  isFiltered: boolean;
  onClearFilters: () => void;
};

// Nothing to show: none added yet, or none matches the search and filters.
function BookListEmpty({ isFiltered, onClearFilters }: EmptyProps) {
  if (isFiltered) {
    return (
      <EmptyState pose="notFound" title="No book matches" description="Try other words or fewer filters.">
        <Button variant="outline" onClick={onClearFilters}>
          Clear filters
        </Button>
      </EmptyState>
    );
  }

  return (
    <EmptyState pose="waiting" title="No books yet" description="Add the first one: only its name is needed.">
      <LinkButton to={BOOKS_PATHS.ADD}>Add book</LinkButton>
    </EmptyState>
  );
}

// The Books catalogue: search, a filter per field (category, collection, tag, author, series, format), sort by name
// or date added, the books as a photo grid, and pages.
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
        description={isFiltered ? `${total} matching` : `${total} in your catalogue`}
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
          <EntryGrid label="Books" density={EntryGridDensityUtil.COMFORTABLE}>
            {books.map((book) => (
              <li key={book.id}>
                <EntryCard
                  entry={book}
                  to={BOOKS_PATHS.catalogue.detail(String(book.id))}
                  details={[book.author?.name, bookSeriesLine(book)]}
                />
              </li>
            ))}
          </EntryGrid>
        )}
        <ListPagination page={page} size={pageSize} total={total} />
      </div>
      <AddFab to={BOOKS_PATHS.ADD} label="Add book" />
    </div>
  );
}

export default BookList;
