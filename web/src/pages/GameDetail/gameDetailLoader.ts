import type { LoaderFunctionArgs } from 'react-router';
import { getAllCollections } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import gameService from '@services/gameService/gameService';
import { getEntryItems } from '@utils/entryMembershipUtils';

// The game with its images, the section's collections (for the toggles) and its copies (one per collection).
export async function loader({ context, params }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const gameId = Number(params.entryId);

  const [game, collections] = await Promise.all([gameService.getGame(gameId), getAllCollections(section)]);
  const items = await getEntryItems(game);

  return { game, collections, items };
}
