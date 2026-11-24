import { chromium } from '@playwright/test';
import { BASE_ROUTES_PATHS, FUNKO_SECTION_PATHS, sectionRoutesPaths } from '../src/application/routes/routesUtils';
import { LIVE_SECTIONS } from '../src/common/utils/sectionUtils';
import { BASE_URL } from './playwright.config';

const WARM_UP_TIMEOUT_MS = 90000;
const SEED_COLLECTION_ID = '1';

// Vite compiles on first request. Warming here keeps that cost out of the first test's timeout.
export default async function globalSetup() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  // Every section's pages, not only Funko's: each section's list and forms are their own lazy chunks.
  const sectionRoutesToWarm = LIVE_SECTIONS.flatMap((section) => {
    const paths = sectionRoutesPaths(section);

    return [paths.HOME, paths.configurations.BASE, paths.entries.BASE, paths.ADD, paths.tags.BASE];
  });
  const routesToWarm = [
    BASE_ROUTES_PATHS.HOME,
    ...sectionRoutesToWarm,
    FUNKO_SECTION_PATHS.collections.detail(SEED_COLLECTION_ID),
  ];

  for (const route of routesToWarm) {
    try {
      await page.goto(`${BASE_URL}${route}`, { waitUntil: 'load', timeout: WARM_UP_TIMEOUT_MS });
    } catch {
      // A miss only means the run pays the compile cost itself, so never fail the suite here.
    }
  }

  await browser.close();
}
