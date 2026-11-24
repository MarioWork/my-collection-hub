import { useLoaderData } from 'react-router';
import type { LoaderDataUtil } from '@app-types/utility';
import FilterPanel from '@components/FilterPanel';
import SearchInput from '@components/SearchInput';
import SectionLayoutMenu from '@components/SectionLayoutMenu';
import SelectFilter, { type FilterOption } from '@components/SelectFilter';
import SortSelect from '@components/SortSelect';
import { toFilterOptions } from '@utils/filterOptionUtils';
import { MediaApiSearchFields } from '@services/mediaService/mediaService';
import { MEDIA_FORMAT_OPTIONS, MEDIA_TYPE_OPTIONS } from '@utils/mediaUtils';
import { useMediaListParams } from '../hooks/useMediaListParams';
import type { loader } from '../mediaListLoader';
import { MEDIA_FILTER_FIELDS, MEDIA_SORT_FIELDS, type MediaFilterField } from '../mediaListUtils';

type FilterCopy = { label: string; anyLabel: string };

const FILTER_COPY: Record<MediaFilterField, FilterCopy> = {
  [MediaApiSearchFields.CATEGORY_ID]: { label: 'Category', anyLabel: 'Any category' },
  [MediaApiSearchFields.COLLECTION_ID]: { label: 'Collection', anyLabel: 'Any collection' },
  [MediaApiSearchFields.TAG_ID]: { label: 'Tag', anyLabel: 'Any tag' },
  [MediaApiSearchFields.TYPE]: { label: 'Media type', anyLabel: 'Any media type' },
  [MediaApiSearchFields.FORMAT]: { label: 'Format', anyLabel: 'Any format' },
  [MediaApiSearchFields.PLATFORM_ID]: { label: 'Platform', anyLabel: 'Any platform' },
};

// The search box, the sort, the layout menu, and the filters drawer with a dropdown per filter (category, collection, tag, type,
// format, platform).
function MediaListToolbar() {
  const { options, sort, titlesResponse } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { query, filterValues, setQuery, setFilter, setSort } = useMediaListParams();
  const activeCount = MEDIA_FILTER_FIELDS.filter((field) => filterValues[field] !== undefined).length;
  const optionsByField: Record<MediaFilterField, FilterOption[]> = {
    [MediaApiSearchFields.CATEGORY_ID]: toFilterOptions(options.categories),
    [MediaApiSearchFields.COLLECTION_ID]: toFilterOptions(options.collections),
    [MediaApiSearchFields.TAG_ID]: toFilterOptions(options.tags),
    [MediaApiSearchFields.TYPE]: toFilterOptions(MEDIA_TYPE_OPTIONS),
    [MediaApiSearchFields.FORMAT]: toFilterOptions(MEDIA_FORMAT_OPTIONS),
    [MediaApiSearchFields.PLATFORM_ID]: toFilterOptions(options.platforms),
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchInput
        label="Search titles"
        placeholder="Name, platform, tag…"
        value={query}
        onChange={setQuery}
        className="min-w-56 flex-1"
      />
      <SortSelect fields={MEDIA_SORT_FIELDS} field={sort.field} direction={sort.direction} onChange={setSort} />
      <FilterPanel activeCount={activeCount} resultCount={titlesResponse.totalResultNumber}>
        {MEDIA_FILTER_FIELDS.map((field) => (
          <SelectFilter
            key={field}
            id={`media-filter-${field}`}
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

export default MediaListToolbar;
