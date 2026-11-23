import type { LoaderFunctionArgs } from 'react-router';
import { getAllCategories, getAllSeries } from '@api/optionLists';
import { sectionContext } from '@application/routes/sectionMiddleware';

export async function loader({ context }: LoaderFunctionArgs) {
  const section = context.get(sectionContext);
  const [categories, series] = await Promise.all([getAllCategories(section), getAllSeries(section)]);

  return { section, categories, series };
}
