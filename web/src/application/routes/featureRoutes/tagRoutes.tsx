import type { RouteObject } from 'react-router';
import type { SectionRoutesPaths } from '../routesUtils';

// A section's tags: the list with its routed New form, and each tag's rename and delete.
export function tagRoutes({ tags }: SectionRoutesPaths): RouteObject[] {
  return [
    {
      path: tags.BASE,
      lazy: () => import('@pages/TagList/TagList.route'),
      children: [{ path: tags.ADD, lazy: () => import('@pages/TagList/components/TagAddPanel/TagAddPanel.route') }],
    },
    {
      path: tags.update(),
      lazy: { action: async () => (await import('@pages/TagList/tagListActions')).tagAction },
    },
  ];
}
