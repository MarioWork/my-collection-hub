import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories, getAllManagedValues } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import { ManagedValueApiLists } from '@services/managedValueService/managedValueService';
import gameService from '@services/gameService/gameService';

// The game with its images, and what its dropdowns offer.
export async function loader({ context, params }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);

  const [game, categories, platforms] = await Promise.all([
    gameService.getGame(Number(params.entryId)),
    getAllCategories(section),
    getAllManagedValues(ManagedValueApiLists.PLATFORMS, section),
  ]);

  return { game, options: { categories, platforms } };
}
