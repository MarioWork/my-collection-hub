import { FUNKO_ROUTES_PATHS } from '@application/routes/routesUtils';
import { expect, test } from '../fixtures/app.fixture';
import { FunkoDetailPage } from '../pages/FunkoDetailPage.page';
import { FunkoListPage } from '../pages/FunkoListPage.page';

test('deleting a funko takes it out of its collections and goes back to the list', async ({ page }) => {
  const list = new FunkoListPage(page);
  const detail = new FunkoDetailPage(page);

  await list.goto();
  await list.search('pikachu');
  await expect(list.tiles).toHaveCount(1);
  await list.openFunko('Pikachu');
  await expect(detail.title).toHaveText('Pikachu');

  await detail.openDeleteDialog('Pikachu');

  await expect(detail.deleteDialog).toContainText('It leaves every collection');

  await detail.confirmDelete();

  await expect(page).toHaveURL(new RegExp(`${FUNKO_ROUTES_PATHS.BASE}$`));

  await list.search('pikachu');

  await expect(list.tiles).toHaveCount(0);
  await expect(list.emptyState).toBeVisible();
});

test('taking away a funko’s last copy asks to delete the funko instead', async ({ page }) => {
  const list = new FunkoListPage(page);
  const detail = new FunkoDetailPage(page);

  await list.goto();
  await list.search('pikachu');
  await expect(list.tiles).toHaveCount(1);
  await list.openFunko('Pikachu');
  await expect(detail.title).toHaveText('Pikachu');

  await detail.untoggleCollection('Owned');

  await expect(detail.deleteDialog).toHaveAccessibleName('This is the last copy of Pikachu');
  await expect(detail.deleteDialog).toContainText('Delete Pikachu and its images?');

  await detail.confirmDelete();

  await expect(page).toHaveURL(new RegExp(`${FUNKO_ROUTES_PATHS.BASE}$`));
  await list.search('pikachu');
  await expect(list.tiles).toHaveCount(0);
});
