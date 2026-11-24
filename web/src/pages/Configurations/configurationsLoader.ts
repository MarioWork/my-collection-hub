import type { LoaderFunctionArgs } from 'react-router';
import { MANAGED_LIST_APIS } from '@api/managedLists';
import { getAllCollections } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';
import { SECTION_MANAGED_LISTS } from '@utils/sectionUtils';

// Every managed list of the section, each asked for by section, in the section's order; and its collections, for
// "New entries go into".
export async function loader({ context }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);

  const [lists, collections] = await Promise.all([
    Promise.all(
      SECTION_MANAGED_LISTS[section].map(async (kind) => ({
        kind,
        values: await MANAGED_LIST_APIS[kind].getAll(section),
      })),
    ),
    getAllCollections(section),
  ]);

  return { section, lists, collections };
}
