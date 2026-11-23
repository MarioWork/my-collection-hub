import type { ManagedValueApiModel } from '@app-types/models';
import { ManagedListUtil, type JSONResponseUtil, type SectionUtil } from '@app-types/utility';
import categoryService from '@services/categoryService/categoryService';
import { CreateCategorySchema, UpdateCategorySchema } from '@services/categoryService/categoryService.type';
import seriesService from '@services/seriesService/seriesService';
import { CreateSeriesSchema, UpdateSeriesSchema } from '@services/seriesService/seriesService.type';
import { getAllCategories, getAllSeries } from './optionLists';

// What the Configurations page does with one managed list: read a section's values, and add, rename or delete one.
// The writes validate against the service's schema first (a ValidationError is the caller's to catch).
type ManagedListApi = {
  getAll: (section: SectionUtil) => Promise<ManagedValueApiModel[]>;
  add: (section: SectionUtil, name: string) => Promise<JSONResponseUtil<ManagedValueApiModel>>;
  rename: (valueId: number, name: string) => Promise<JSONResponseUtil<ManagedValueApiModel>>;
  remove: (valueId: number) => Promise<JSONResponseUtil>;
};

// One entry per managed list: a new list (makers, scales...) adds its service here and its copy on the page.
export const MANAGED_LIST_APIS: Record<ManagedListUtil, ManagedListApi> = {
  [ManagedListUtil.CATEGORIES]: {
    getAll: getAllCategories,
    add: async (section, name) => categoryService.addCategory(await CreateCategorySchema.validate({ section, name })),
    rename: async (valueId, name) =>
      categoryService.updateCategory(valueId, await UpdateCategorySchema.validate({ name })),
    remove: (valueId) => categoryService.deleteCategory(valueId),
  },
  [ManagedListUtil.SERIES]: {
    getAll: getAllSeries,
    add: async (section, name) => seriesService.addSeries(await CreateSeriesSchema.validate({ section, name })),
    rename: async (valueId, name) => seriesService.updateSeries(valueId, await UpdateSeriesSchema.validate({ name })),
    remove: (valueId) => seriesService.deleteSeries(valueId),
  },
};
