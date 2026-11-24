import { redirect, type LoaderFunction } from 'react-router';
import { sectionContext } from './sectionMiddleware';
import { FUNKO_SECTION_PATHS, sectionRoutesPaths } from './routesUtils';

// Every redirect-only loader in one module, loaded lazily by featureRoutes/redirectRoutes.tsx: the addresses from
// before sections, a section's retired catalogue and All items, and the home of each section that has no home page
// of its own.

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

// One loader per old address.
export const funkosRedirectLoader = redirectTo(FUNKO_SECTION_PATHS.entries.BASE, { isKeepingRest: true });
export const addRedirectLoader = redirectTo(FUNKO_SECTION_PATHS.ADD);
export const collectionsRedirectLoader = redirectTo(FUNKO_SECTION_PATHS.collections.BASE, { isKeepingRest: true });
// All items is gone: its filters (collection, tag) are the list's.
export const itemsRedirectLoader = redirectTo(FUNKO_SECTION_PATHS.entries.BASE);
// Categories and series are both on the Configurations page now.
export const configurationsRedirectLoader = redirectTo(FUNKO_SECTION_PATHS.configurations.BASE);
export const tagsRedirectLoader = redirectTo(FUNKO_SECTION_PATHS.tags.BASE, { isKeepingRest: true });

// A section with no home page of its own opens on its list.
export const listRedirectLoader: LoaderFunction = ({ context }) => {
  const section = context.get(sectionContext);

  return redirect(sectionRoutesPaths(section).entries.BASE);
};

// A section's old catalogue address, and whatever followed it ("/statues/catalogue/7" → "/statues/statues/7").
export const retiredCatalogueRedirectLoader: LoaderFunction = (args) => {
  const section = args.context.get(sectionContext);

  return redirectTo(sectionRoutesPaths(section).entries.BASE, { isKeepingRest: true })(args);
};

// A section's old All items page: its collection and tag filters read the same on the list.
export const retiredItemsRedirectLoader: LoaderFunction = (args) => {
  const section = args.context.get(sectionContext);

  return redirectTo(sectionRoutesPaths(section).entries.BASE)(args);
};
