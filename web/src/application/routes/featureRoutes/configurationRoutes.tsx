import type { RouteObject } from 'react-router';
import type { SectionRoutesPaths } from '../routesUtils';

const configurationsActions = () => import('@pages/Configurations/configurationsActions');

// A section's Configurations page. Each list's path (`:listKind`) holds its create action and, below it, its routed
// New form; a value's path holds its rename and delete. All of them render the page, so every write reloads its
// lists. Which lists a section has is SECTION_MANAGED_LISTS; any other `:listKind` is refused.
export function configurationRoutes({ configurations }: SectionRoutesPaths): RouteObject[] {
  return [
    {
      path: configurations.BASE,
      lazy: () => import('@pages/Configurations/Configurations.route'),
      children: [
        {
          path: configurations.list(),
          lazy: { action: async () => (await configurationsActions()).createManagedValueAction },
          children: [
            {
              path: configurations.add(),
              lazy: () => import('@pages/Configurations/components/ManagedValueAddPanel/ManagedValueAddPanel.route'),
            },
          ],
        },
        {
          path: configurations.value(),
          lazy: { action: async () => (await configurationsActions()).managedValueAction },
        },
      ],
    },
  ];
}
