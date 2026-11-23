import { redirect, type LoaderFunction } from 'react-router';

type Options = {
  // Keeps what followed the old path ("/funkos/12/edit" → "<target>/12/edit"); otherwise lands on the target itself.
  isKeepingRest?: boolean;
};

// The loader of an address from before sections: sends the visit to its new page, with the same query.
export function redirectTo(target: string, { isKeepingRest = false }: Options = {}): LoaderFunction {
  return ({ request, params }) => {
    const rest = params['*'] ?? '';
    const hasRest = isKeepingRest && rest !== '';
    const path = hasRest ? `${target}/${rest}` : target;

    return redirect(`${path}${new URL(request.url).search}`);
  };
}
