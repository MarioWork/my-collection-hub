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
import { LegoSetApiSearchFields } from '@services/legoSetService/legoSetService';
import { useLegoSetListParams } from '../hooks/useLegoSetListParams';
import type { loader } from '../legoSetListLoader';
import { LEGO_SET_FILTER_FIELDS, LEGO_SET_SORT_FIELDS, type LegoSetFilterField } from '../legoSetListUtils';

type FilterCopy = { label: string; anyLabel: string };

const FILTER_COPY: Record<LegoSetFilterField, FilterCopy> = {
  [LegoSetApiSearchFields.CATEGORY_ID]: { label: 'Theme', anyLabel: 'Any theme' },
  [LegoSetApiSearchFields.COLLECTION_ID]: { label: 'Collection', anyLabel: 'Any collection' },
};

// The search box, the sort, the layout menu, and the filters drawer with a dropdown per filter (theme, collection), then the tag and
// images filters every section shares.
function LegoSetListToolbar() {
  const { options, sort, legoSetsResponse } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { query, filterValues, presenceValues, activeFilterCount, setQuery, setFilter, setPresence, setSort } =
    useLegoSetListParams();
  const optionsByField: Record<LegoSetFilterField, FilterOption[]> = {
    [LegoSetApiSearchFields.CATEGORY_ID]: toFilterOptions(options.categories),
    [LegoSetApiSearchFields.COLLECTION_ID]: toFilterOptions(options.collections),
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchInput
        label="Search sets"
        placeholder="Name, set number, theme, tag…"
        value={query}
        onChange={setQuery}
        className="min-w-56 flex-1"
      />
      <SortSelect
        fields={sortFieldsForQuery(LEGO_SET_SORT_FIELDS, query)}
        field={sort.field}
        direction={sort.direction}
        onChange={setSort}
      />
      <FilterPanel activeCount={activeFilterCount} resultCount={legoSetsResponse.totalResultNumber}>
        {LEGO_SET_FILTER_FIELDS.map((field) => (
          <SelectFilter
            key={field}
            id={`lego-set-filter-${field}`}
            label={FILTER_COPY[field].label}
            anyLabel={FILTER_COPY[field].anyLabel}
            value={filterValues[field]}
            options={optionsByField[field]}
            onChange={(value) => setFilter(field, value)}
          />
        ))}
        <EntryPresenceFilters
          idPrefix="lego-set-filter"
          tagOptions={toFilterOptions(options.tags)}
          values={presenceValues}
          onChange={setPresence}
        />
      </FilterPanel>
      <SectionLayoutMenu />
    </div>
  );
}

export default LegoSetListToolbar;
