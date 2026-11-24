import type { LoaderFunctionArgs } from 'react-router';
import { getAllCollections } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import legoSetService from '@services/legoSetService/legoSetService';
import { getEntryItems } from '@utils/entryMembershipUtils';

// The set with its images, the section's collections (for the toggles) and its copies (one per collection).
export async function loader({ context, params }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const legoSetId = Number(params.entryId);

  const [legoSet, collections] = await Promise.all([legoSetService.getLegoSet(legoSetId), getAllCollections(section)]);
  const items = await getEntryItems(legoSet);

  return { legoSet, collections, items };
}
