import { object, string, type InferType } from 'yup';
import type { MediaTitleApiModel, NamedApiModel } from '@app-types/models';
import { MediaFormatUtil, MediaTypeUtil } from '@app-types/utility';
import type { CreateMediaTitle } from '@services/mediaService/mediaService.type';
import { entryNameSchema } from '@utils/entryUtils';
import { fixedOrNull } from '@utils/fixedSetUtils';
import { NONE, numberOrNull, numberText, optionalWholeNumberText } from '@utils/formValueUtils';
import { MEDIA_YEAR_MAX, MEDIA_YEAR_MIN, MEDIA_YEAR_RANGE_MESSAGE } from '@utils/mediaUtils';

// The picks are select values: the id or the fixed value as a string, '' for none. The year is typed text.
export const mediaTitleFormSchema = object({
  name: entryNameSchema,
  categoryId: string().defined(),
  type: string().defined(),
  format: string().defined(),
  platformId: string().defined(),
  year: optionalWholeNumberText(MEDIA_YEAR_RANGE_MESSAGE, MEDIA_YEAR_MIN, MEDIA_YEAR_MAX),
});

export type MediaTitleFormValues = InferType<typeof mediaTitleFormSchema>;

// What the form's dropdowns offer: the Media section's managed lists.
export type MediaTitleFormOptions = {
  categories: NamedApiModel[];
  platforms: NamedApiModel[];
};

// Empty for Add, the title's own values for Edit.
export function getInitialMediaTitleValues(mediaTitle: MediaTitleApiModel | null): MediaTitleFormValues {
  return {
    name: mediaTitle?.name ?? '',
    categoryId: numberText(mediaTitle?.category?.id),
    type: mediaTitle?.type ?? NONE,
    format: mediaTitle?.format ?? NONE,
    platformId: numberText(mediaTitle?.platform?.id),
    year: numberText(mediaTitle?.year),
  };
}

export function toMediaTitlePayload(values: MediaTitleFormValues): CreateMediaTitle {
  return {
    name: values.name.trim(),
    categoryId: numberOrNull(values.categoryId),
    type: fixedOrNull(values.type, MediaTypeUtil),
    format: fixedOrNull(values.format, MediaFormatUtil),
    platformId: numberOrNull(values.platformId),
    year: numberOrNull(values.year),
  };
}
