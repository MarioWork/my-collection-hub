import { useLoaderData } from 'react-router';
import type { LoaderDataUtil } from '@app-types/utility';
import EntryPresenceFilters from '@components/EntryPresenceFilters';
import FilterPanel from '@components/FilterPanel';
import SearchInput from '@components/SearchInput';
import SectionLayoutMenu from '@components/SectionLayoutMenu';
import SelectFilter, { type FilterOption } from '@components/SelectFilter';
import SortSelect from '@components/SortSelect';
import { sortFieldsForQuery } from '@utils/entryListUtils';
import { toFilterOptions } from '@utils/filterOptionUtils';
import { BookApiSearchFields } from '@services/bookService/bookService';
import { BOOK_FORMAT_OPTIONS } from '@utils/bookUtils';
import { useBookListParams } from '../hooks/useBookListParams';
import type { loader } from '../bookListLoader';
import { BOOK_FILTER_FIELDS, BOOK_SORT_FIELDS, type BookFilterField } from '../bookListUtils';

type FilterCopy = { label: string; anyLabel: string };

const FILTER_COPY: Record<BookFilterField, FilterCopy> = {
  [BookApiSearchFields.CATEGORY_ID]: { label: 'Category', anyLabel: 'Any category' },
  [BookApiSearchFields.COLLECTION_ID]: { label: 'Collection', anyLabel: 'Any collection' },
  [BookApiSearchFields.AUTHOR_ID]: { label: 'Author', anyLabel: 'Any author' },
  [BookApiSearchFields.SERIES_ID]: { label: 'Series', anyLabel: 'Any series' },
  [BookApiSearchFields.FORMAT]: { label: 'Book format', anyLabel: 'Any book format' },
};

// The search box, the sort, the layout menu, and the filters drawer with a dropdown per filter (category, collection, author,
// series, format), then the tag and images filters every section shares.
function BookListToolbar() {
  const { options, sort, booksResponse } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { query, filterValues, presenceValues, activeFilterCount, setQuery, setFilter, setPresence, setSort } =
    useBookListParams();
  const optionsByField: Record<BookFilterField, FilterOption[]> = {
    [BookApiSearchFields.CATEGORY_ID]: toFilterOptions(options.categories),
    [BookApiSearchFields.COLLECTION_ID]: toFilterOptions(options.collections),
    [BookApiSearchFields.AUTHOR_ID]: toFilterOptions(options.authors),
    [BookApiSearchFields.SERIES_ID]: toFilterOptions(options.series),
    [BookApiSearchFields.FORMAT]: toFilterOptions(BOOK_FORMAT_OPTIONS),
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchInput
        label="Search books"
        placeholder="Name, author, series, ISBN…"
        value={query}
        onChange={setQuery}
        className="min-w-56 flex-1"
      />
      <SortSelect
        fields={sortFieldsForQuery(BOOK_SORT_FIELDS, query)}
        field={sort.field}
        direction={sort.direction}
        onChange={setSort}
      />
      <FilterPanel activeCount={activeFilterCount} resultCount={booksResponse.totalResultNumber}>
        {BOOK_FILTER_FIELDS.map((field) => (
          <SelectFilter
            key={field}
            id={`book-filter-${field}`}
            label={FILTER_COPY[field].label}
            anyLabel={FILTER_COPY[field].anyLabel}
            value={filterValues[field]}
            options={optionsByField[field]}
            onChange={(value) => setFilter(field, value)}
          />
        ))}
        <EntryPresenceFilters
          idPrefix="book-filter"
          tagOptions={toFilterOptions(options.tags)}
          values={presenceValues}
          onChange={setPresence}
        />
      </FilterPanel>
      <SectionLayoutMenu />
    </div>
  );
}

export default BookListToolbar;
