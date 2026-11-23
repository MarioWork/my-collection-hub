import type { RouteObject } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import { CATEGORY_ROUTES_PATHS, SECTION_ROUTES_PATHS, SERIES_ROUTES_PATHS } from '../routesUtils';

const configurationsActions = () => import('@pages/Configurations/configurationsActions');

// The Funko section's Configurations page. Each list's path holds its create action and, below it, its routed New
// form; a row's path holds its rename and delete. All of them render the page, so every write reloads its lists.
export const configurationRoutes: RouteObject[] = [
  {
    path: SECTION_ROUTES_PATHS.configurations(SectionUtil.FUNKO),
    lazy: () => import('@pages/Configurations/Configurations.route'),
    children: [
      {
        path: CATEGORY_ROUTES_PATHS.BASE,
        lazy: { action: async () => (await configurationsActions()).createCategoryAction },
        children: [
          {
            path: CATEGORY_ROUTES_PATHS.ADD,
            lazy: () => import('@pages/Configurations/components/CategoryAddPanel/CategoryAddPanel.route'),
          },
        ],
      },
      {
        path: CATEGORY_ROUTES_PATHS.update(),
        lazy: { action: async () => (await configurationsActions()).categoryAction },
      },
      {
        path: SERIES_ROUTES_PATHS.BASE,
        lazy: { action: async () => (await configurationsActions()).createSeriesAction },
        children: [
          {
            path: SERIES_ROUTES_PATHS.ADD,
            lazy: () => import('@pages/Configurations/components/SeriesAddPanel/SeriesAddPanel.route'),
          },
        ],
      },
      {
        path: SERIES_ROUTES_PATHS.update(),
        lazy: { action: async () => (await configurationsActions()).seriesAction },
      },
    ],
  },
];
