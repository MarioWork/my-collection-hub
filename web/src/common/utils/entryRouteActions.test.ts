import { http, HttpResponse } from 'msw/http';
import type { JSONResponseUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { server, TEST_BASE_API_URL } from '@mocks/server';
import { saveWithNewImages } from '@utils/entryRouteActions';
import { SERVER_ERROR_STATUS } from '@utils/httpStatusUtils';
import { IMAGE_FIELD } from '@utils/pendingImageUtils';

const ENTRY_ID = 1;
const PNG_TYPE = 'image/png';
const SAVED: JSONResponseUtil<string> = { success: true, data: 'saved' };

function formWithFile(type = PNG_TYPE): FormData {
  const formData = new FormData();

  formData.append(IMAGE_FIELD, new File([new Uint8Array([1, 2, 3])], 'front.png', { type }));

  return formData;
}

function countImages(): number {
  return mockStore.images.filter((image) => image.entryId === ENTRY_ID).length;
}

it('saves the fields, then adds the new images', async () => {
  const countBefore = countImages();

  const result = await saveWithNewImages(ENTRY_ID, formWithFile(), () => Promise.resolve(SAVED));

  expect(result).toEqual(SAVED);
  expect(countImages()).toBe(countBefore + 1);
});

it('adds no image when the fields are refused, so a retry never adds it twice', async () => {
  const countBefore = countImages();
  const refused: JSONResponseUtil<string> = { success: false, error: { message: 'Already exists' } };

  const result = await saveWithNewImages(ENTRY_ID, formWithFile(), () => Promise.resolve(refused));

  expect(result).toEqual(refused);
  expect(countImages()).toBe(countBefore);
});

it('says the images are not saved, and why, when their upload fails', async () => {
  server.use(
    http.post(`${TEST_BASE_API_URL}/entries/:entryId/images`, () =>
      HttpResponse.json({ code: 'INTERNAL_ERROR', message: 'Disk is full' }, { status: SERVER_ERROR_STATUS }),
    ),
  );

  const result = await saveWithNewImages(ENTRY_ID, formWithFile(), () => Promise.resolve(SAVED));

  expect(result).toEqual({
    success: false,
    error: { message: 'The details are saved, but the new images are not. Disk is full' },
  });
});

it('saves nothing when a picked file is not an image', async () => {
  const saveFields = vi.fn(() => Promise.resolve(SAVED));

  const result = await saveWithNewImages(ENTRY_ID, formWithFile('text/plain'), saveFields);

  expect(result.success).toBe(false);
  expect(result.error?.message).toMatch(/Only image files/);
  expect(saveFields).not.toHaveBeenCalled();
});
