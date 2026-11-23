import { useLoaderData } from 'react-router';
import type { NamedApiModel } from '@app-types/models';
import type { LoaderDataUtil } from '@app-types/utility';
import FilterPanel from '@components/FilterPanel';
import SearchInput from '@components/SearchInput';
import SelectFilter, { type FilterOption } from '@components/SelectFilter';
import SortSelect from '@components/SortSelect';
import { LegoSetApiSearchFields } from '@services/legoSetService/legoSetService';
import { useLegoSetListParams } from '../hooks/useLegoSetListParams';
import type { loader } from '../legoSetListLoader';
import { LEGO_SET_FILTER_FIELDS, LEGO_SET_SORT_FIELDS, type LegoSetFilterField } from '../legoSetListUtils';

type FilterCopy = { label: string; anyLabel: string };

const FILTER_COPY: Record<LegoSetFilterField, FilterCopy> = {
  [LegoSetApiSearchFields.CATEGORY_ID]: { label: 'Theme', anyLabel: 'Any theme' },
  [LegoSetApiSearchFields.COLLECTION_ID]: { label: 'Collection', anyLabel: 'Any collection' },
  [LegoSetApiSearchFields.TAG_ID]: { label: 'Tag', anyLabel: 'Any tag' },
};

function toOptions(rows: NamedApiModel[]): FilterOption[] {
  return rows.map((row) => ({ value: String(row.id), label: row.name }));
}

// The search box, the sort, and the filters drawer with a dropdown per filter (theme, collection, tag), like the
// Statues list.
function LegoSetListToolbar() {
  const { options, sort, legoSetsResponse } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { query, filterValues, setQuery, setFilter, setSort } = useLegoSetListParams();
  const activeCount = LEGO_SET_FILTER_FIELDS.filter((field) => filterValues[field] !== undefined).length;
  const optionsByField: Record<LegoSetFilterField, FilterOption[]> = {
    [LegoSetApiSearchFields.CATEGORY_ID]: toOptions(options.categories),
    [LegoSetApiSearchFields.COLLECTION_ID]: toOptions(options.collections),
    [LegoSetApiSearchFields.TAG_ID]: toOptions(options.tags),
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
      <SortSelect fields={LEGO_SET_SORT_FIELDS} field={sort.field} direction={sort.direction} onChange={setSort} />
      <FilterPanel activeCount={activeCount} resultCount={legoSetsResponse.totalResultNumber}>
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
      </FilterPanel>
    </div>
  );
}

export default LegoSetListToolbar;
