import type { RouteObject } from 'react-router';
import { ADD_ROUTES_PATHS } from '../routesUtils';

const addRoute = () => import('@pages/Add/Add.route');

export const addRoutes: RouteObject[] = [{ path: ADD_ROUTES_PATHS.BASE, lazy: addRoute }];
