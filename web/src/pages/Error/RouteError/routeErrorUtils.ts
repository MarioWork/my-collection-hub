import { isRouteErrorResponse } from 'react-router';
import { NOT_FOUND_STATUS } from '@utils/httpStatusUtils';
import type { ErrorCopy, ErrorKind } from './types';

export const ERROR_COPY: Record<ErrorKind, ErrorCopy> = {
  notFound: {
    label: 'Box 404',
    title: 'This shelf is empty',
    description: 'We looked in every box, but this page is not here. The link may be old or mistyped.',
  },
  broken: {
    label: 'Oops',
    title: 'Something went wrong',
    description: 'This page tripped over on the way in. Try again, or head back home.',
  },
};

export function errorKindOf(error: unknown): ErrorKind {
  const isNotFound = isRouteErrorResponse(error) && error.status === NOT_FOUND_STATUS;

  if (isNotFound) return 'notFound';

  return 'broken';
}
