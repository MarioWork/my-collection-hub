import { useLoaderData } from 'react-router';
import type { LoaderDataUtil } from '@app-types/utility';
import FilterPanel from '@components/FilterPanel';
import type { OptionalSelectOption } from '@components/OptionalSelectField';
import SearchInput from '@components/SearchInput';
import SelectFilter, { type FilterOption } from '@components/SelectFilter';
import SortSelect from '@components/SortSelect';
import { BookApiSearchFields } from '@services/bookService/bookService';
import { BOOK_FORMAT_OPTIONS } from '@utils/bookUtils';
import { useBookListParams } from '../hooks/useBookListParams';
import type { loader } from '../bookListLoader';
import { BOOK_FILTER_FIELDS, BOOK_SORT_FIELDS } from '../bookListUtils';

type BookFilterField = (typeof BOOK_FILTER_FIELDS)[number];

type FilterCopy = { label: string; anyLabel: string };

const FILTER_COPY: Record<BookFilterField, FilterCopy> = {
  [BookApiSearchFields.CATEGORY_ID]: { label: 'Category', anyLabel: 'Any category' },
  [BookApiSearchFields.COLLECTION_ID]: { label: 'Collection', anyLabel: 'Any collection' },
  [BookApiSearchFields.TAG_ID]: { label: 'Tag', anyLabel: 'Any tag' },
  [BookApiSearchFields.AUTHOR_ID]: { label: 'Author', anyLabel: 'Any author' },
  [BookApiSearchFields.SERIES_ID]: { label: 'Series', anyLabel: 'Any series' },
  [BookApiSearchFields.FORMAT]: { label: 'Format', anyLabel: 'Any format' },
};

// A managed list's values or the formats, as the filter's options.
function toOptions(rows: OptionalSelectOption[]): FilterOption[] {
  return rows.map((row) => ({ value: String(row.id), label: row.name }));
}

// The search box, the sort, and the filters drawer with a dropdown per filter (category, collection, tag, author,
// series, format), like the Funko list.
function BookListToolbar() {
  const { options, sort, booksResponse } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { query, filterValues, setQuery, setFilter, setSort } = useBookListParams();
  const activeCount = BOOK_FILTER_FIELDS.filter((field) => filterValues[field] !== undefined).length;
  const optionsByField: Record<BookFilterField, FilterOption[]> = {
    [BookApiSearchFields.CATEGORY_ID]: toOptions(options.categories),
    [BookApiSearchFields.COLLECTION_ID]: toOptions(options.collections),
    [BookApiSearchFields.TAG_ID]: toOptions(options.tags),
    [BookApiSearchFields.AUTHOR_ID]: toOptions(options.authors),
    [BookApiSearchFields.SERIES_ID]: toOptions(options.series),
    [BookApiSearchFields.FORMAT]: toOptions(BOOK_FORMAT_OPTIONS),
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
      <SortSelect fields={BOOK_SORT_FIELDS} field={sort.field} direction={sort.direction} onChange={setSort} />
      <FilterPanel activeCount={activeCount} resultCount={booksResponse.totalResultNumber}>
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
      </FilterPanel>
    </div>
  );
}

export default BookListToolbar;
