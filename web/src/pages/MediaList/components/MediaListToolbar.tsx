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
import { MediaApiSearchFields } from '@services/mediaService/mediaService';
import { MEDIA_FORMAT_OPTIONS, MEDIA_TYPE_OPTIONS } from '@utils/mediaUtils';
import { useMediaListParams } from '../hooks/useMediaListParams';
import type { loader } from '../mediaListLoader';
import { MEDIA_FILTER_FIELDS, MEDIA_SORT_FIELDS, type MediaFilterField } from '../mediaListUtils';

type FilterCopy = { label: string; anyLabel: string };

const FILTER_COPY: Record<MediaFilterField, FilterCopy> = {
  [MediaApiSearchFields.CATEGORY_ID]: { label: 'Category', anyLabel: 'Any category' },
  [MediaApiSearchFields.COLLECTION_ID]: { label: 'Collection', anyLabel: 'Any collection' },
  [MediaApiSearchFields.TYPE]: { label: 'Media type', anyLabel: 'Any media type' },
  [MediaApiSearchFields.FORMAT]: { label: 'Format', anyLabel: 'Any format' },
  [MediaApiSearchFields.PLATFORM_ID]: { label: 'Platform', anyLabel: 'Any platform' },
};

// The search box, the sort, the layout menu, and the filters drawer with a dropdown per filter (category, collection, type, format,
// platform), then the tag and images filters every section shares.
function MediaListToolbar() {
  const { options, sort, titlesResponse } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { query, filterValues, presenceValues, activeFilterCount, setQuery, setFilter, setPresence, setSort } =
    useMediaListParams();
  const optionsByField: Record<MediaFilterField, FilterOption[]> = {
    [MediaApiSearchFields.CATEGORY_ID]: toFilterOptions(options.categories),
    [MediaApiSearchFields.COLLECTION_ID]: toFilterOptions(options.collections),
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
      <SortSelect
        fields={sortFieldsForQuery(MEDIA_SORT_FIELDS, query)}
        field={sort.field}
        direction={sort.direction}
        onChange={setSort}
      />
      <FilterPanel activeCount={activeFilterCount} resultCount={titlesResponse.totalResultNumber}>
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
        <EntryPresenceFilters
          idPrefix="media-filter"
          tagOptions={toFilterOptions(options.tags)}
          values={presenceValues}
          onChange={setPresence}
        />
      </FilterPanel>
      <SectionLayoutMenu />
    </div>
  );
}

export default MediaListToolbar;
