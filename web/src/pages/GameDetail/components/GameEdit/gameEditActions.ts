import type { ActionFunctionArgs } from 'react-router';
import type { GameApiModel } from '@app-types/models';
import type { JSONResponseUtil } from '@app-types/utility';
import gameService from '@services/gameService/gameService';
import { UpdateGameSchema, type UpdateGame } from '@services/gameService/gameService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { saveWithNewImages } from '@utils/entryRouteActions';
import { parseFormData } from '@utils/formDataUtils';

type EditGameFormData = { game: UpdateGame };

// PATCH /games/:gameId with the form's fields; null clears an optional one. Then its new images.
export const editGameAction = async ({
  request,
  params,
}: ActionFunctionArgs): Promise<JSONResponseUtil<GameApiModel>> => {
  const entryId = Number(params.entryId);
  const formData = await request.formData();
  const { game } = parseFormData<EditGameFormData>(formData);

  return failWhenInvalid(async () => {
    const valid = await UpdateGameSchema.validate(game);

    return saveWithNewImages(entryId, formData, () => gameService.updateGame(entryId, valid));
  });
};
