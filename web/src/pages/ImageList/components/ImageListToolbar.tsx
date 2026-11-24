import { List, ListTree } from 'lucide-react';
import FilterChips from '@components/FilterChips';
import FilterPanel from '@components/FilterPanel';
import SearchInput from '@components/SearchInput';
import ViewMenu, { type ViewOption } from '@components/ViewMenu';
import SelectFilter from '@components/SelectFilter';
import SortSelect from '@components/SortSelect';
import { useImageListParams } from '../hooks/useImageListParams';
import { ImageViewUtil } from '@app-types/utility';
import { HAS_ENTRY_OPTIONS, IMAGE_SORT_FIELDS } from '../imageListUtils';

const VIEW_OPTIONS: ViewOption<ImageViewUtil>[] = [
  {
    value: ImageViewUtil.ENTRIES,
    label: 'Group by entry',
    description: 'A row per entry, with its totals',
    icon: ListTree,
  },
  { value: ImageViewUtil.IMAGES, label: 'All images', description: 'Every image as its own row', icon: List },
];

// Search, sort, the filters (section, being used or not) and the view (every image, or grouped by entry); then the
// applied filters as chips.
function ImageListToolbar() {
  const {
    data,
    query,
    hasEntry,
    section,
    sectionOptions,
    chips,
    setQuery,
    setHasEntry,
    setSection,
    setView,
    setSort,
    clearFilters,
  } = useImageListParams();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          value={query}
          onChange={setQuery}
          label="Search images"
          placeholder="Search entry, code or file name…"
          className="min-w-56 flex-1"
        />
        <SortSelect
          fields={IMAGE_SORT_FIELDS}
          field={data.sort.field}
          direction={data.sort.direction}
          onChange={setSort}
        />
        <FilterPanel activeCount={chips.length} resultCount={data.total}>
          <SelectFilter
            id="filter-section"
            label="Section"
            anyLabel="Any section"
            value={section}
            options={sectionOptions}
            onChange={setSection}
          />
          <SelectFilter
            id="filter-has-entry"
            label="Entry"
            anyLabel="Any"
            value={hasEntry}
            options={HAS_ENTRY_OPTIONS}
            onChange={setHasEntry}
          />
        </FilterPanel>
        <div className="flex items-center gap-2 @md:ml-auto">
          <ViewMenu label="View" options={VIEW_OPTIONS} value={data.view} onChange={setView} />
        </div>
      </div>
      <FilterChips chips={chips} onClearAll={clearFilters} />
    </div>
  );
}

export default ImageListToolbar;
