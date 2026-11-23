import { http, HttpResponse } from 'msw/http';
import type { RouteObject } from 'react-router';
import { renderRoutes, screen, shellRoute } from '@test-utils';
import { liveSectionRoutes } from '@application/routes/featureRoutes/sectionRoutes';
import { FUNKO_ROUTES_PATHS, FUNKO_SECTION_PATHS } from '@application/routes/routesUtils';
import { mockStore } from '@mocks/mockStore';
import { server, TEST_BASE_API_URL } from '@mocks/server';
import { SERVER_ERROR_STATUS } from '@utils/httpStatusUtils';
import RouteError from './RouteError';

const SERVER_ERROR_MESSAGE = 'SQLITE_BUSY: database is locked';
const UNKNOWN_PATH = '/no-such-shelf';

// The Funko section's pages under a root that has the app's one error boundary, as in application/routes/index.tsx.
const routes: RouteObject[] = [{ path: '/', errorElement: <RouteError />, children: [shellRoute(liveSectionRoutes)] }];

it('offers a reload and hides the error itself when a loader fails', async () => {
  const [funko] = mockStore.funkos;
  server.use(
    http.get(`${TEST_BASE_API_URL}/funkos/:funkoId`, () =>
      HttpResponse.json({ code: 'INTERNAL_ERROR', message: SERVER_ERROR_MESSAGE }, { status: SERVER_ERROR_STATUS }),
    ),
  );
  renderRoutes(routes, { initialEntries: [FUNKO_ROUTES_PATHS.detail(String(funko?.id))] });

  expect(await screen.findByRole('heading', { level: 1, name: 'Something went wrong' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Try again' })).toBeVisible();
  expect(screen.queryByText(SERVER_ERROR_MESSAGE)).not.toBeInTheDocument();
});

it('shows the empty shelf with a way home when the address is unknown', async () => {
  renderRoutes(routes, { initialEntries: [UNKNOWN_PATH] });

  expect(await screen.findByRole('heading', { level: 1, name: 'This shelf is empty' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Back to home' })).toBeVisible();
});

it('shows the empty shelf for a managed list the section does not have', async () => {
  renderRoutes(routes, { initialEntries: [`${FUNKO_SECTION_PATHS.configurations.BASE}/makers/add`] });

  expect(await screen.findByRole('heading', { level: 1, name: 'This shelf is empty' })).toBeVisible();
});

it('names the logo link after the app', async () => {
  renderRoutes(routes, { initialEntries: [UNKNOWN_PATH] });

  expect(await screen.findByRole('link', { name: 'MyCollectionHub home' })).toBeVisible();
});
