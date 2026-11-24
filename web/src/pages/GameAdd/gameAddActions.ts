import type { ActionFunctionArgs } from 'react-router';
import { SectionUtil, type JSONResponseUtil } from '@app-types/utility';
import gameService from '@services/gameService/gameService';
import { CreateGameSchema, type GameFields } from '@services/gameService/gameService.type';
import { failWhenInvalid } from '@utils/actionUtils';
import { openCreatedEntry, type NewEntryFormData } from '@utils/entryRouteActions';
import { parseFormData } from '@utils/formDataUtils';

// Creates the game with its first copy in each ticked collection (one request, all or nothing), then opens its
// page (where images are added).
export const createGameAction = async ({ request }: ActionFunctionArgs): Promise<JSONResponseUtil | Response> => {
  const { entry, collectionIds } = parseFormData<NewEntryFormData<GameFields>>(await request.formData());

  return failWhenInvalid(async () => {
    const valid = await CreateGameSchema.validate({ ...entry, collectionIds });

    return openCreatedEntry(await gameService.addGame(valid), SectionUtil.GAMES);
  });
};
