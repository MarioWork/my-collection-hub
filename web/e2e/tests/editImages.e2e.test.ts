import path from 'node:path';
import { http, HttpResponse } from 'msw/http';
import { SectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { BASE_API_URL, expect, test } from '../fixtures/app.fixture';
import { EntryEditPage } from '../pages/EntryEditPage.page';

const IMAGES = ['front.png', 'back.png'].map((file) => path.join(import.meta.dirname, '../fixtures/images', file));
const SERVER_ERROR_STATUS = 500;

// Funko has its own Edit form; every other section shares the one Statues uses.
const EDITED_ENTRIES = [
  { section: SectionUtil.FUNKO, firstEntryId: () => mockStore.funkos[0]?.id },
  { section: SectionUtil.STATUES, firstEntryId: () => mockStore.statues[0]?.id },
];

for (const { section, firstEntryId } of EDITED_ENTRIES) {
  test(`${section}: Save adds the newly picked images, with no other change`, async ({ page }) => {
    const edit = new EntryEditPage(page);
    const entryId = String(firstEntryId());

    await edit.goto(section, entryId);
    await expect(edit.saveButton).toBeVisible();
    const countBefore = await edit.storedImages.count();

    await edit.chooseImages(IMAGES);
    await expect(edit.newImages).toHaveCount(IMAGES.length);
    await edit.save();
    await edit.waitUntilClosed();

    await edit.goto(section, entryId);
    await expect(edit.storedImages).toHaveCount(countBefore + IMAGES.length);
  });

  test(`${section}: a failed upload keeps the panel open with the images still picked, and a retry adds them once`, async ({
    page,
    network,
  }) => {
    const edit = new EntryEditPage(page);
    const entryId = String(firstEntryId());

    network.use(
      http.post(
        `${BASE_API_URL}/entries/:entryId/images`,
        () => HttpResponse.json({ code: 'INTERNAL_ERROR', message: 'Disk is full' }, { status: SERVER_ERROR_STATUS }),
        { once: true },
      ),
    );
    await edit.goto(section, entryId);
    await expect(edit.saveButton).toBeVisible();
    const countBefore = await edit.storedImages.count();

    await edit.chooseImages(IMAGES);
    await edit.save();

    await expect(edit.error).toContainText('the new images are not. Disk is full');
    await expect(edit.newImages).toHaveCount(IMAGES.length);

    await edit.save();
    await edit.waitUntilClosed();

    await edit.goto(section, entryId);
    await expect(edit.storedImages).toHaveCount(countBefore + IMAGES.length);
  });
}
