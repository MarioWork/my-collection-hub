import { data, type LoaderFunctionArgs } from 'react-router';
import { sectionContext } from '@application/routes/sectionMiddleware';
import { NOT_FOUND_STATUS } from '@utils/httpStatusUtils';
import { managedListOf } from '@utils/sectionUtils';

// The list named in the URL; one the section does not have is a page that does not exist.
export function loader({ params, context }: LoaderFunctionArgs) {
  const kind = managedListOf(context.get(sectionContext), params.listKind);

  // React Router's documented way to answer 404 from a loader: a thrown data() response, not an Error.
  // eslint-disable-next-line @typescript-eslint/only-throw-error
  if (!kind) throw data(null, { status: NOT_FOUND_STATUS });

  return { kind };
}
