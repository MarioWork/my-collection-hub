import type { CategoryApiModel, CollectionApiModel, SeriesApiModel, TagApiModel } from '@app-types/models';
import EntryPresenceFilters from '@components/EntryPresenceFilters';
import SelectFilter from '@components/SelectFilter';
import { FunkoApiSearchFields } from '@services/funkoService/funkoService';
import { toFilterOptions } from '@utils/filterOptionUtils';
import { FUNKO_TYPE_OPTIONS } from '@utils/funkoUtils';
import { FALSE_VALUE, TRUE_VALUE } from '@utils/listParamsUtils';
import type { FunkoFilterField, FunkoFilterUpdates } from '../funkoListUtils';

type Props = {
  categories: CategoryApiModel[];
  series: SeriesApiModel[];
  collections: CollectionApiModel[];
  tags: TagApiModel[];
  filters: Record<FunkoFilterField, string | undefined>;
  onChange: (updates: FunkoFilterUpdates) => void;
};

const YES_NO_OPTIONS = [
  { value: TRUE_VALUE, label: 'Yes' },
  { value: FALSE_VALUE, label: 'No' },
];

function FunkoFilters({ categories, series, collections, tags, filters, onChange }: Props) {
  return (
    <>
      <SelectFilter
        id="filter-category"
        label="Category"
        anyLabel="Any category"
        value={filters[FunkoApiSearchFields.CATEGORY_ID]}
        options={toFilterOptions(categories)}
        onChange={(value) => onChange({ [FunkoApiSearchFields.CATEGORY_ID]: value })}
      />
      <SelectFilter
        id="filter-series"
        label="Series"
        anyLabel="Any series"
        value={filters[FunkoApiSearchFields.SERIES_ID]}
        options={toFilterOptions(series)}
        onChange={(value) => onChange({ [FunkoApiSearchFields.SERIES_ID]: value })}
      />
      <SelectFilter
        id="filter-type"
        label="Type"
        anyLabel="Any type"
        value={filters[FunkoApiSearchFields.TYPE]}
        options={toFilterOptions(FUNKO_TYPE_OPTIONS)}
        onChange={(value) => onChange({ [FunkoApiSearchFields.TYPE]: value })}
      />
      <SelectFilter
        id="filter-chase"
        label="Chase"
        anyLabel="Any"
        value={filters[FunkoApiSearchFields.IS_CHASE]}
        options={YES_NO_OPTIONS}
        onChange={(value) => onChange({ [FunkoApiSearchFields.IS_CHASE]: value })}
      />
      <SelectFilter
        id="filter-collection"
        label="Collection"
        anyLabel="Any collection"
        value={filters[FunkoApiSearchFields.COLLECTION_ID]}
        options={toFilterOptions(collections)}
        onChange={(value) => onChange({ [FunkoApiSearchFields.COLLECTION_ID]: value })}
      />
      <EntryPresenceFilters idPrefix="filter" tagOptions={toFilterOptions(tags)} values={filters} onChange={onChange} />
    </>
  );
}

export default FunkoFilters;
