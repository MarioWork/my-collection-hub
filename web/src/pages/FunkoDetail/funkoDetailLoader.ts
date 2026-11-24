import type { LoaderFunctionArgs } from 'react-router';
import { getAllCollections } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import funkoService from '@services/funkoService/funkoService';
import { getEntryItems } from '@utils/entryMembershipUtils';

// The funko with its images, every collection (for the Lists menu) and this funko's copies (per-collection blocks).
export async function loader({ context, params }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const funkoId = Number(params.entryId);

  const [funko, collections] = await Promise.all([funkoService.getFunko(funkoId), getAllCollections(section)]);
  const items = await getEntryItems(funko);

  return { funko, collections, items };
}
