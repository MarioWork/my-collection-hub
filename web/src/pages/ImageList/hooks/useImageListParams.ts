import { useLoaderData } from 'react-router';
import { ApiUrlParamsUtil, type LoaderDataUtil, type ImageViewUtil } from '@app-types/utility';
import type { FilterChip } from '@components/FilterChips';
import type { FilterOption } from '@components/SelectFilter';
import type { SortOption } from '@components/SortSelect';
import { useListParams } from '@hooks/useListParams';
import { ImageApiSearchFields } from '@services/imageService/imageService';
import type { loader } from '../imageListLoader';
import { useLocalStorage } from '@hooks/useLocalStorage';
import { useVisibleSections } from '@hooks/useVisibleSections';
import { DEFAULT_IMAGE_VIEW, IMAGE_VIEW_STORAGE_KEY } from '@utils/layoutUtils';
import { ALL_SECTION_OPTIONS, HAS_ENTRY_OPTIONS, IMAGE_VIEW_PARAM, sectionOptionsOf } from '../imageListUtils';

// The filters the panel offers, each one value from its own options; its chip reads "Section: Lego" or "Being used".
const IMAGE_FILTERS = [
  { field: ImageApiSearchFields.SECTION, options: ALL_SECTION_OPTIONS, chipPrefix: 'Section: ' },
  { field: ImageApiSearchFields.HAS_ENTRY, options: HAS_ENTRY_OPTIONS, chipPrefix: '' },
] as const;

function optionLabel(options: readonly FilterOption[], value: string | undefined): string | undefined {
  return options.find((option) => option.value === value)?.label;
}

// The Images page's URL state, typed: the view, the search, the section and "being used" filters, the sort and the
// filters' chips. The Section filter offers the sections shown in Settings, in their order.
export function useImageListParams() {
  const data = useLoaderData<LoaderDataUtil<typeof loader>>();
  const sectionOptions = sectionOptionsOf(useVisibleSections());
  const { getParam, setParams, clearParams } = useListParams();
  const [, setStoredView] = useLocalStorage<ImageViewUtil>(IMAGE_VIEW_STORAGE_KEY, DEFAULT_IMAGE_VIEW);
  const query = getParam(ImageApiSearchFields.QUERY) ?? '';
  const hasEntry = getParam(ImageApiSearchFields.HAS_ENTRY);
  const section = getParam(ImageApiSearchFields.SECTION);

  const setHasEntry = (value: string | undefined) => setParams({ [ImageApiSearchFields.HAS_ENTRY]: value });
  const setSection = (value: string | undefined) => setParams({ [ImageApiSearchFields.SECTION]: value });

  const chips: FilterChip[] = IMAGE_FILTERS.flatMap(({ field, options, chipPrefix }) => {
    const label = optionLabel(options, getParam(field));

    if (!label) return [];

    return [{ key: field, label: `${chipPrefix}${label}`, onRemove: () => setParams({ [field]: undefined }) }];
  });

  return {
    data,
    query,
    hasEntry,
    section,
    sectionOptions,
    chips,
    setQuery: (value: string) => setParams({ [ImageApiSearchFields.QUERY]: value }, { isTyping: true }),
    setHasEntry,
    setSection,
    // Picking a view saves it as this device's default (like the other lists' layouts) and puts it in the URL.
    setView: (view: ImageViewUtil) => {
      setStoredView(view);
      setParams({ [IMAGE_VIEW_PARAM]: view });
    },
    setSort: ({ field, direction }: SortOption) =>
      setParams({ [ApiUrlParamsUtil.sorting_fields]: field, [ApiUrlParamsUtil.sortingDirection]: direction }),
    clearFilters: () => clearParams(IMAGE_FILTERS.map(({ field }) => field)),
  };
}
