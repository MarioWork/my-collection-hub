import { expect, test } from '../fixtures/app.fixture';
import { SectionUtil } from '@app-types/utility';
import { TagListPage } from '../pages/TagListPage.page';

const NEW_TAG_NAME = 'Top shelf';

test('adds a tag to the Lego section, and only the Lego tags list it', async ({ page }) => {
  const tags = new TagListPage(page);

  await tags.goto(SectionUtil.LEGO);
  await expect(tags.heading).toBeVisible();

  await tags.add(NEW_TAG_NAME);

  await expect(page.getByText(`Added ${NEW_TAG_NAME}`)).toBeVisible();
  await expect(tags.main.getByText(NEW_TAG_NAME, { exact: true })).toBeVisible();

  await tags.goto(SectionUtil.FUNKO);
  await expect(tags.heading).toBeVisible();
  await expect(tags.main.getByText(NEW_TAG_NAME, { exact: true })).toHaveCount(0);
});
