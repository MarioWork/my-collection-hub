import { PAGE_ICONS } from '@utils/navigationUtils';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { SEARCH_PAGE_PARAMS } from '@application/routes/routesUtils';
import EmptyState from '@components/EmptyState';
import PageHeader from '@components/PageHeader';
import SearchResults from '@components/SearchResults';
import { useSuggestions } from '@hooks/useSuggestions';
import { cn } from '@utils/classNameUtils';
import { DIMMABLE_CLASS, DIMMED_CLASS } from '@utils/motionUtils';
import SearchField from './components/SearchField';

// The phone's Search tab, laid out like the other pages: the header tile holds the field (results as you type); the
// results sit in one white tile below. Opened from the Home page's search box, it starts with that query.
function Search() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get(SEARCH_PAGE_PARAMS.QUERY) ?? '');
  const { suggestions, isLoading, query: debouncedQuery } = useSuggestions(query);
  const hasQuery = debouncedQuery.length > 0;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={PAGE_ICONS.SEARCH}
        title="Search"
        description="Every shown section at once: entries, categories, series, collections and tags."
      >
        <SearchField value={query} onChange={setQuery} />
      </PageHeader>
      <div className={cn('rounded-xl border bg-card p-4', DIMMABLE_CLASS, isLoading && hasQuery && DIMMED_CLASS)}>
        {hasQuery ? (
          <SearchResults query={debouncedQuery} suggestions={suggestions} isLoading={isLoading} />
        ) : (
          <EmptyState
            pose="searching"
            title="Search everything"
            description="Type a name, a number or a box like “Box 3”. Results show as you type."
          />
        )}
      </div>
    </div>
  );
}

export default Search;
