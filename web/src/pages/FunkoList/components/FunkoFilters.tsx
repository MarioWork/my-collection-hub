import type {
  CategoryApiModel,
  CollectionApiModel,
  SeriesApiModel,
  TagApiModel,
} from '@app-types/models';
import SelectFilter from '@components/SelectFilter';
import { FunkoApiSearchFields } from '@services/funkoService/funkoService';
import { toFilterOptions } from '@utils/filterOptionUtils';
import { FUNKO_TYPE_OPTIONS } from '@utils/funkoUtils';
import { FALSE_VALUE, TRUE_VALUE } from '@utils/listParamsUtils';
import type { FunkoFilterField, FunkoFilterUpdates } from '../hooks/useFunkoListParams';
import OptionalFilter from './OptionalFilter';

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

const IMAGE_OPTIONS = [
  { value: TRUE_VALUE, label: 'Has images' },
  { value: FALSE_VALUE, label: 'No images' },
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
      <OptionalFilter
        id="filter-collection"
        label="Collection"
        anyLabel="Any collection"
        noneLabel="No collections"
        idField={FunkoApiSearchFields.COLLECTION_ID}
        hasField={FunkoApiSearchFields.HAS_COLLECTIONS}
        filters={filters}
        options={toFilterOptions(collections)}
        onChange={onChange}
      />
      <OptionalFilter
        id="filter-tag"
        label="Tag"
        anyLabel="Any tag"
        noneLabel="No tags"
        idField={FunkoApiSearchFields.TAG_ID}
        hasField={FunkoApiSearchFields.HAS_TAGS}
        filters={filters}
        options={toFilterOptions(tags)}
        onChange={onChange}
      />
      <SelectFilter
        id="filter-has-images"
        label="Images"
        anyLabel="Any"
        value={filters[FunkoApiSearchFields.HAS_IMAGES]}
        options={IMAGE_OPTIONS}
        onChange={(value) => onChange({ [FunkoApiSearchFields.HAS_IMAGES]: value })}
      />
    </>
  );
}

export default FunkoFilters;
