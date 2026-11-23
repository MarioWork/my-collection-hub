import type {
  CategoryApiModel,
  CollectionApiModel,
  ManagedListValueApiModel,
  SeriesApiModel,
  TagApiModel,
} from '@app-types/models';
import type { SectionUtil } from '@app-types/utility';
import categoryService, { DEFAULT_CATEGORY_SORT_FIELD } from '@services/categoryService/categoryService';
import collectionService, {
  CollectionApiSearchFields,
  DEFAULT_COLLECTION_SORT_FIELD,
} from '@services/collectionService/collectionService';
import managedValueService, {
  DEFAULT_MANAGED_VALUE_SORT_FIELD,
  type ManagedValueApiLists,
} from '@services/managedValueService/managedValueService';
import seriesService, { DEFAULT_SERIES_SORT_FIELD } from '@services/seriesService/seriesService';
import tagService, { DEFAULT_TAG_SORT_FIELD } from '@services/tagService/tagService';
import { fetchEveryPage } from './fetchEveryPage';

// The full lists of one section behind dropdowns, filters and pickers, sorted by name: all of them, however many
// there are.

export const getAllCategories = (section: SectionUtil): Promise<CategoryApiModel[]> =>
  fetchEveryPage((pagination) =>
    categoryService.getCategories({ section, pagination, sortingField: DEFAULT_CATEGORY_SORT_FIELD }),
  );

export const getAllSeries = (section: SectionUtil): Promise<SeriesApiModel[]> =>
  fetchEveryPage((pagination) =>
    seriesService.getSeriesList({ section, pagination, sortingField: DEFAULT_SERIES_SORT_FIELD }),
  );

// Every value of one managed list (makers, scales...) in a section.
export const getAllManagedValues = (
  list: ManagedValueApiLists,
  section: SectionUtil,
): Promise<ManagedListValueApiModel[]> =>
  fetchEveryPage((pagination) =>
    managedValueService.getManagedValues(list, { section, pagination, sortingField: DEFAULT_MANAGED_VALUE_SORT_FIELD }),
  );

export const getAllTags = (section: SectionUtil): Promise<TagApiModel[]> =>
  fetchEveryPage((pagination) => tagService.getTags({ section, pagination, sortingField: DEFAULT_TAG_SORT_FIELD }));

// Optionally narrowed by name (the Collections page's search box).
export const getAllCollections = (section: SectionUtil, name?: string): Promise<CollectionApiModel[]> =>
  fetchEveryPage((pagination) =>
    collectionService.getCollections({
      section,
      pagination,
      sortingField: DEFAULT_COLLECTION_SORT_FIELD,
      [CollectionApiSearchFields.NAME]: name,
    }),
  );
