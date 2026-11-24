import { object, string, type InferType } from 'yup';
import type { GameApiModel, NamedApiModel } from '@app-types/models';
import { GameFormatUtil } from '@app-types/utility';
import type { GameFields } from '@services/gameService/gameService.type';
import { entryNameSchema } from '@utils/entryUtils';
import { fixedOrNull } from '@utils/fixedSetUtils';
import { NONE, numberOrNull, numberText, optionalWholeNumberText } from '@utils/formValueUtils';
import { GAME_YEAR_MAX, GAME_YEAR_MIN, GAME_YEAR_RANGE_MESSAGE } from '@utils/gameUtils';

// The picks are select values: the id or the fixed value as a string, '' for none. The year is typed text.
export const gameFormSchema = object({
  name: entryNameSchema,
  categoryId: string().defined(),
  platformId: string().defined(),
  format: string().defined(),
  year: optionalWholeNumberText(GAME_YEAR_RANGE_MESSAGE, GAME_YEAR_MIN, GAME_YEAR_MAX),
});

export type GameFormValues = InferType<typeof gameFormSchema>;

// What the form's dropdowns offer: the Games section's managed lists (its genres are its categories).
export type GameFormOptions = {
  categories: NamedApiModel[];
  platforms: NamedApiModel[];
};

// Empty for Add, the game's own values for Edit.
export function getInitialGameValues(game: GameApiModel | null): GameFormValues {
  return {
    name: game?.name ?? '',
    categoryId: numberText(game?.category?.id),
    platformId: numberText(game?.platform?.id),
    format: game?.format ?? NONE,
    year: numberText(game?.year),
  };
}

export function toGamePayload(values: GameFormValues): GameFields {
  return {
    name: values.name.trim(),
    categoryId: numberOrNull(values.categoryId),
    platformId: numberOrNull(values.platformId),
    format: fixedOrNull(values.format, GameFormatUtil),
    year: numberOrNull(values.year),
  };
}
