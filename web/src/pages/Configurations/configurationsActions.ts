import type { ActionFunctionArgs } from 'react-router';
import type { CategoryApiModel, SeriesApiModel } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil } from '@app-types/utility';
import { sectionContext } from '@application/routes/sectionMiddleware';
import type { ManageEntityFormData } from '@components/ManageForm';
import categoryService from '@services/categoryService/categoryService';
import { CreateCategorySchema, UpdateCategorySchema } from '@services/categoryService/categoryService.type';
import seriesService from '@services/seriesService/seriesService';
import { CreateSeriesSchema, UpdateSeriesSchema } from '@services/seriesService/seriesService.type';
import { actionForVerbs, failWhenInvalid, type VerbActionMap } from '@utils/actionUtils';
import { parseFormData } from '@utils/formDataUtils';

// The New category form and the category pickers that create inline post here: the category joins the open section.
export const createCategoryAction = async ({
  request,
  context,
}: ActionFunctionArgs): Promise<JSONResponseUtil<CategoryApiModel>> => {
  const { entity } = parseFormData<ManageEntityFormData>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await CreateCategorySchema.validate({ section: context.get(sectionContext), name: entity.name });

    return categoryService.addCategory(valid);
  });
};

const updateCategoryAction = async ({
  request,
  params,
}: ActionFunctionArgs): Promise<JSONResponseUtil<CategoryApiModel>> => {
  const { entity } = parseFormData<ManageEntityFormData>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await UpdateCategorySchema.validate({ name: entity.name });

    return categoryService.updateCategory(Number(params.categoryId), valid);
  });
};

const deleteCategoryAction = async ({ params }: ActionFunctionArgs): Promise<JSONResponseUtil> =>
  categoryService.deleteCategory(Number(params.categoryId));

const CATEGORY_ACTION_MAP: VerbActionMap = {
  [HttpVerbsUtil.PATCH]: updateCategoryAction,
  [HttpVerbsUtil.DELETE]: deleteCategoryAction,
};

// One path, two verbs: PATCH renames, DELETE removes.
export const categoryAction = actionForVerbs(CATEGORY_ACTION_MAP);

// The New series form and the series pickers that create inline post here: the series joins the open section.
export const createSeriesAction = async ({
  request,
  context,
}: ActionFunctionArgs): Promise<JSONResponseUtil<SeriesApiModel>> => {
  const { entity } = parseFormData<ManageEntityFormData>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await CreateSeriesSchema.validate({ section: context.get(sectionContext), name: entity.name });

    return seriesService.addSeries(valid);
  });
};

const updateSeriesAction = async ({
  request,
  params,
}: ActionFunctionArgs): Promise<JSONResponseUtil<SeriesApiModel>> => {
  const { entity } = parseFormData<ManageEntityFormData>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await UpdateSeriesSchema.validate({ name: entity.name });

    return seriesService.updateSeries(Number(params.seriesId), valid);
  });
};

const deleteSeriesAction = async ({ params }: ActionFunctionArgs): Promise<JSONResponseUtil> =>
  seriesService.deleteSeries(Number(params.seriesId));

const SERIES_ACTION_MAP: VerbActionMap = {
  [HttpVerbsUtil.PATCH]: updateSeriesAction,
  [HttpVerbsUtil.DELETE]: deleteSeriesAction,
};

// One path, two verbs: PATCH renames, DELETE removes.
export const seriesAction = actionForVerbs(SERIES_ACTION_MAP);
