import type { LoaderFunctionArgs } from 'react-router';
import { getAllTags } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';

export async function loader({ context }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  return { tags: await getAllTags(section) };
}
