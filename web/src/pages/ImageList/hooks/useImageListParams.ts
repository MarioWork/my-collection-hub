import { useLoaderData } from 'react-router';
import { ApiUrlParamsUtil, type LoaderDataUtil, type ImageViewUtil } from '@app-types/utility';
import type { FilterChip } from '@components/FilterChips';
import type { SortOption } from '@components/SortSelect';
import { useListParams } from '@hooks/useListParams';
import { ImageApiSearchFields } from '@services/imageService/imageService';
import type { loader } from '../imageListLoader';
import { useLocalStorage } from '@hooks/useLocalStorage';
import { DEFAULT_IMAGE_VIEW, IMAGE_VIEW_STORAGE_KEY } from '@utils/layoutUtils';
import { HAS_ENTRY_OPTIONS, IMAGE_VIEW_PARAM } from '../imageListUtils';

// The Images page's URL state, typed: the view, the search, the "being used" filter, the sort and its chip.
export function useImageListParams() {
  const data = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { getParam, setParams } = useListParams();
  const [, setStoredView] = useLocalStorage<ImageViewUtil>(IMAGE_VIEW_STORAGE_KEY, DEFAULT_IMAGE_VIEW);
  const query = getParam(ImageApiSearchFields.QUERY) ?? '';
  const hasEntry = getParam(ImageApiSearchFields.HAS_ENTRY);
  const hasEntryLabel = HAS_ENTRY_OPTIONS.find((option) => option.value === hasEntry)?.label;

  const setHasEntry = (value: string | undefined) => setParams({ [ImageApiSearchFields.HAS_ENTRY]: value });
  const chips: FilterChip[] = hasEntryLabel
    ? [{ key: ImageApiSearchFields.HAS_ENTRY, label: hasEntryLabel, onRemove: () => setHasEntry(undefined) }]
    : [];

  return {
    data,
    query,
    hasEntry,
    chips,
    setQuery: (value: string) => setParams({ [ImageApiSearchFields.QUERY]: value }, { isTyping: true }),
    setHasEntry,
    // Picking a view saves it as this device's default (like the other lists' layouts) and puts it in the URL.
    setView: (view: ImageViewUtil) => {
      setStoredView(view);
      setParams({ [IMAGE_VIEW_PARAM]: view });
    },
    setSort: ({ field, direction }: SortOption) =>
      setParams({ [ApiUrlParamsUtil.sorting_fields]: field, [ApiUrlParamsUtil.sortingDirection]: direction }),
    clearFilters: () => setHasEntry(undefined),
  };
}
