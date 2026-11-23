import { useLoaderData } from 'react-router';
import type { NamedApiModel } from '@app-types/models';
import type { LoaderDataUtil } from '@app-types/utility';
import SearchInput from '@components/SearchInput';
import SelectFilter, { type FilterOption } from '@components/SelectFilter';
import SortSelect from '@components/SortSelect';
import { StatueApiSearchFields } from '@services/statueService/statueService';
import { useStatueListParams } from '../hooks/useStatueListParams';
import type { loader } from '../statueListLoader';
import { STATUE_FILTER_FIELDS, STATUE_SORT_FIELDS } from '../statueListUtils';

type StatueFilterField = (typeof STATUE_FILTER_FIELDS)[number];

type FilterCopy = { label: string; anyLabel: string };

const FILTER_COPY: Record<StatueFilterField, FilterCopy> = {
  [StatueApiSearchFields.CATEGORY_ID]: { label: 'Category', anyLabel: 'Any category' },
  [StatueApiSearchFields.COLLECTION_ID]: { label: 'Collection', anyLabel: 'Any collection' },
  [StatueApiSearchFields.TAG_ID]: { label: 'Tag', anyLabel: 'Any tag' },
  [StatueApiSearchFields.MAKER_ID]: { label: 'Maker', anyLabel: 'Any maker' },
  [StatueApiSearchFields.SCALE_ID]: { label: 'Scale', anyLabel: 'Any scale' },
};

function toOptions(rows: NamedApiModel[]): FilterOption[] {
  return rows.map((row) => ({ value: String(row.id), label: row.name }));
}

// The search box, a dropdown per filter (category, collection, tag, maker, scale) and the sort.
function StatueListToolbar() {
  const { options, sort } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { query, filterValues, setQuery, setFilter, setSort } = useStatueListParams();
  const optionsByField: Record<StatueFilterField, FilterOption[]> = {
    [StatueApiSearchFields.CATEGORY_ID]: toOptions(options.categories),
    [StatueApiSearchFields.COLLECTION_ID]: toOptions(options.collections),
    [StatueApiSearchFields.TAG_ID]: toOptions(options.tags),
    [StatueApiSearchFields.MAKER_ID]: toOptions(options.makers),
    [StatueApiSearchFields.SCALE_ID]: toOptions(options.scales),
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-2">
        <SearchInput
          label="Search statues"
          placeholder="Name, maker, scale, tag…"
          value={query}
          onChange={setQuery}
          className="min-w-0 flex-1"
        />
        <SortSelect fields={STATUE_SORT_FIELDS} field={sort.field} direction={sort.direction} onChange={setSort} />
      </div>
      <div className="grid grid-cols-2 gap-2 @2xl:grid-cols-5">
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
      </div>
    </div>
  );
}

export default StatueListToolbar;
