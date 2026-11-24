import type { LoaderFunctionArgs } from 'react-router';
import { getAllCollections } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import statueService from '@services/statueService/statueService';
import { getEntryItems } from '@utils/entryMembershipUtils';

// The statue with its images, the section's collections (for the toggles) and its copies (one per collection).
export async function loader({ context, params }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const statueId = Number(params.entryId);

  const [statue, collections] = await Promise.all([statueService.getStatue(statueId), getAllCollections(section)]);
  const items = await getEntryItems(statue);

  return { statue, collections, items };
}
