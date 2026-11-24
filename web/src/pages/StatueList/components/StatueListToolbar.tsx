import { useLoaderData } from 'react-router';
import type { LoaderDataUtil } from '@app-types/utility';
import FilterPanel from '@components/FilterPanel';
import SearchInput from '@components/SearchInput';
import SectionLayoutMenu from '@components/SectionLayoutMenu';
import SelectFilter, { type FilterOption } from '@components/SelectFilter';
import SortSelect from '@components/SortSelect';
import { toFilterOptions } from '@utils/filterOptionUtils';
import { StatueApiSearchFields } from '@services/statueService/statueService';
import { useStatueListParams } from '../hooks/useStatueListParams';
import type { loader } from '../statueListLoader';
import { STATUE_FILTER_FIELDS, STATUE_SORT_FIELDS, type StatueFilterField } from '../statueListUtils';

type FilterCopy = { label: string; anyLabel: string };

const FILTER_COPY: Record<StatueFilterField, FilterCopy> = {
  [StatueApiSearchFields.CATEGORY_ID]: { label: 'Category', anyLabel: 'Any category' },
  [StatueApiSearchFields.COLLECTION_ID]: { label: 'Collection', anyLabel: 'Any collection' },
  [StatueApiSearchFields.TAG_ID]: { label: 'Tag', anyLabel: 'Any tag' },
  [StatueApiSearchFields.MAKER_ID]: { label: 'Maker', anyLabel: 'Any maker' },
  [StatueApiSearchFields.SCALE_ID]: { label: 'Scale', anyLabel: 'Any scale' },
};

// The search box, the sort, the layout menu, and the filters drawer with a dropdown per filter (category, collection, tag, maker,
// scale).
function StatueListToolbar() {
  const { options, sort, statuesResponse } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { query, filterValues, setQuery, setFilter, setSort } = useStatueListParams();
  const activeCount = STATUE_FILTER_FIELDS.filter((field) => filterValues[field] !== undefined).length;
  const optionsByField: Record<StatueFilterField, FilterOption[]> = {
    [StatueApiSearchFields.CATEGORY_ID]: toFilterOptions(options.categories),
    [StatueApiSearchFields.COLLECTION_ID]: toFilterOptions(options.collections),
    [StatueApiSearchFields.TAG_ID]: toFilterOptions(options.tags),
    [StatueApiSearchFields.MAKER_ID]: toFilterOptions(options.makers),
    [StatueApiSearchFields.SCALE_ID]: toFilterOptions(options.scales),
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchInput
        label="Search statues"
        placeholder="Name, maker, scale, tag…"
        value={query}
        onChange={setQuery}
        className="min-w-56 flex-1"
      />
      <SortSelect fields={STATUE_SORT_FIELDS} field={sort.field} direction={sort.direction} onChange={setSort} />
      <FilterPanel activeCount={activeCount} resultCount={statuesResponse.totalResultNumber}>
        {STATUE_FILTER_FIELDS.map((field) => (
          <SelectFilter
            key={field}
            id={`statue-filter-${field}`}
            label={FILTER_COPY[field].label}
            anyLabel={FILTER_COPY[field].anyLabel}
            value={filterValues[field]}
            options={optionsByField[field]}
            onChange={(value) => setFilter(field, value)}
          />
        ))}
      </FilterPanel>
      <SectionLayoutMenu />
    </div>
  );
}

export default StatueListToolbar;
