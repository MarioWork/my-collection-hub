import type { Locator, Page } from '@playwright/test';

// The page on screen's own heading (its one h1): "Home", "Search", a section's name, an entry's name.
export function pageHeading(page: Page, name: string): Locator {
  return page.getByRole('heading', { level: 1, name });
}
