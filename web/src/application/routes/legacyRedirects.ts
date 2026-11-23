import { redirect, type LoaderFunction } from 'react-router';
import { FUNKO_SECTION_PATHS } from './routesUtils';

type Options = {
  // Keeps what followed the old path ("/funkos/12/edit" → "<target>/12/edit"); otherwise lands on the target itself.
  isKeepingRest?: boolean;
};

// The loader of an address from before sections: sends the visit to its new page, with the same query.
function redirectTo(target: string, { isKeepingRest = false }: Options = {}): LoaderFunction {
  return ({ request, params }) => {
    const rest = params['*'] ?? '';
    const hasRest = isKeepingRest && rest !== '';
    const path = hasRest ? `${target}/${rest}` : target;

    return redirect(`${path}${new URL(request.url).search}`);
  };
}

// One loader per old address, loaded lazily by featureRoutes/legacyRoutes.tsx.
export const funkosRedirectLoader = redirectTo(FUNKO_SECTION_PATHS.catalogue.BASE, { isKeepingRest: true });
export const addRedirectLoader = redirectTo(FUNKO_SECTION_PATHS.ADD);
export const collectionsRedirectLoader = redirectTo(FUNKO_SECTION_PATHS.collections.BASE, { isKeepingRest: true });
export const itemsRedirectLoader = redirectTo(FUNKO_SECTION_PATHS.ITEMS);
// Categories and series are both on the Configurations page now.
export const configurationsRedirectLoader = redirectTo(FUNKO_SECTION_PATHS.configurations.BASE);
export const tagsRedirectLoader = redirectTo(FUNKO_SECTION_PATHS.tags.BASE, { isKeepingRest: true });
