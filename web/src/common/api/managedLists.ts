import type { ManagedValueApiModel, NamedApiModel } from '@app-types/models';
import { ManagedListUtil, type JSONResponseUtil, type SectionUtil } from '@app-types/utility';
import categoryService from '@services/categoryService/categoryService';
import { CreateCategorySchema, UpdateCategorySchema } from '@services/categoryService/categoryService.type';
import managedValueService, { ManagedValueApiLists } from '@services/managedValueService/managedValueService';
import {
  CreateManagedValueSchema,
  UpdateManagedValueSchema,
} from '@services/managedValueService/managedValueService.type';
import seriesService from '@services/seriesService/seriesService';
import { CreateSeriesSchema, UpdateSeriesSchema } from '@services/seriesService/seriesService.type';
import { getAllCategories, getAllManagedValues, getAllSeries } from './optionLists';

// What the Configurations page does with one managed list: read a section's values, and add, rename or delete one.
// The writes validate against the service's schema first (a ValidationError is the caller's to catch).
type ManagedListApi = {
  getAll: (section: SectionUtil) => Promise<ManagedValueApiModel[]>;
  add: (section: SectionUtil, name: string) => Promise<JSONResponseUtil<NamedApiModel>>;
  rename: (valueId: number, name: string) => Promise<JSONResponseUtil<NamedApiModel>>;
  remove: (valueId: number) => Promise<JSONResponseUtil>;
};

type CountedValue = { id: number; name: string; funkoCount: number };

// Categories and series count their entries as `funkoCount` (from before sections).
function toManagedValue({ id, name, funkoCount }: CountedValue): ManagedValueApiModel {
  return { id, name, entryCount: funkoCount };
}

// The lists the API serves through its one managed-list module (/makers, /scales): the same calls, a different path.
function managedValueListApi(list: ManagedValueApiLists): ManagedListApi {
  return {
    getAll: (section) => getAllManagedValues(list, section),
    add: async (section, name) =>
      managedValueService.addManagedValue(list, await CreateManagedValueSchema.validate({ section, name })),
    rename: async (valueId, name) =>
      managedValueService.updateManagedValue(list, valueId, await UpdateManagedValueSchema.validate({ name })),
    remove: (valueId) => managedValueService.deleteManagedValue(list, valueId),
  };
}

// One entry per managed list: a new list (authors, platforms...) adds its API here and its copy on the page.
export const MANAGED_LIST_APIS: Record<ManagedListUtil, ManagedListApi> = {
  [ManagedListUtil.CATEGORIES]: {
    getAll: async (section) => (await getAllCategories(section)).map(toManagedValue),
    add: async (section, name) => categoryService.addCategory(await CreateCategorySchema.validate({ section, name })),
    rename: async (valueId, name) =>
      categoryService.updateCategory(valueId, await UpdateCategorySchema.validate({ name })),
    remove: (valueId) => categoryService.deleteCategory(valueId),
  },
  [ManagedListUtil.SERIES]: {
    getAll: async (section) => (await getAllSeries(section)).map(toManagedValue),
    add: async (section, name) => seriesService.addSeries(await CreateSeriesSchema.validate({ section, name })),
    rename: async (valueId, name) => seriesService.updateSeries(valueId, await UpdateSeriesSchema.validate({ name })),
    remove: (valueId) => seriesService.deleteSeries(valueId),
  },
  [ManagedListUtil.MAKERS]: managedValueListApi(ManagedValueApiLists.MAKERS),
  [ManagedListUtil.SCALES]: managedValueListApi(ManagedValueApiLists.SCALES),
  [ManagedListUtil.PLATFORMS]: managedValueListApi(ManagedValueApiLists.PLATFORMS),
  [ManagedListUtil.AUTHORS]: managedValueListApi(ManagedValueApiLists.AUTHORS),
};
