import { http, HttpResponse } from 'msw/http';
import type { ActionFunctionArgs } from 'react-router';
import { FunkoTypeUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';
import { server, TEST_BASE_API_URL } from '@mocks/server';
import { createFormData } from '@utils/formDataUtils';
import { SERVER_ERROR_STATUS } from '@utils/httpStatusUtils';
import { DEFAULT_CURRENCY } from '@utils/moneyUtils';
import { IMAGE_FIELD } from '@utils/pendingImageUtils';
import { addFunkoAction } from './addActions';
import type { AddCopy } from './addUtils';

const NEW_FUNKO_NAME = 'Bulbasaur';
const OWNED_ID = 1;
const WISHLIST_ID = 2;
const PAID_CENTS = 1499;

type Submission = {
  collectionIds?: number[];
  copy?: Partial<AddCopy>;
  seriesId?: number | null;
};

function failWith500() {
  return HttpResponse.json(
    { code: 'INTERNAL_ERROR', message: 'Something went wrong' },
    { status: SERVER_ERROR_STATUS },
  );
}

// The copy details as the Add form sends them: one of it, nothing else known unless given.
function newCopy(details: Partial<AddCopy> = {}): AddCopy {
  return {
    quantity: 1,
    condition: null,
    purchasePriceCents: null,
    purchaseCurrency: DEFAULT_CURRENCY,
    purchasedAt: null,
    notes: null,
    tagIds: [],
    ...details,
  };
}

// The Add form's create submission: one new funko, one image, filed in Owned unless told otherwise.
async function submitNewFunko({
  collectionIds = [OWNED_ID],
  copy = {},
  seriesId = mockStore.series[0]?.id,
}: Submission = {}) {
  const [category] = mockStore.categories;
  const formData = createFormData({
    funko: {
      name: NEW_FUNKO_NAME,
      number: '1',
      type: FunkoTypeUtil.POP,
      categoryId: category?.id,
      seriesId,
      isChase: false,
    },
    collectionIds,
    copy: newCopy(copy),
  });
  formData.append(IMAGE_FIELD, new File([new Uint8Array([1, 2, 3])], 'front.png', { type: 'image/png' }));
  const request = new Request('http://localhost/add', { method: 'POST', body: formData });

  return addFunkoAction({ request, params: {} } as ActionFunctionArgs);
}

function isNewFunkoStored() {
  return mockStore.funkos.some((funko) => funko.name === NEW_FUNKO_NAME);
}

it('saves the funko, its image and its list when every step goes through', async () => {
  const result = await submitNewFunko();

  expect(result.success).toBe(true);
  expect(result.data?.funko.collections.map((collection) => collection.id)).toEqual([OWNED_ID]);
});

it('refuses the funko and stores nothing when it has no series', async () => {
  const result = await submitNewFunko({ seriesId: null });

  expect(result.success).toBe(false);
  expect(isNewFunkoStored()).toBe(false);
});

it('gives every chosen collection a copy holding the form’s details, in the one create', async () => {
  server.use(http.patch(`${TEST_BASE_API_URL}/collections/:collectionId/items/:itemId`, failWith500));

  const result = await submitNewFunko({
    collectionIds: [OWNED_ID, WISHLIST_ID],
    copy: { quantity: 2, purchasePriceCents: PAID_CENTS },
  });
  const copyIn = (collectionId: number) =>
    mockStore.items.find((item) => item.collectionId === collectionId && item.entryId === result.data?.funko.id);

  expect(result.success).toBe(true);
  expect(copyIn(OWNED_ID)).toMatchObject({ quantity: 2, purchasePriceCents: PAID_CENTS });
  expect(copyIn(WISHLIST_ID)).toMatchObject({ quantity: 2, purchasePriceCents: PAID_CENTS });
});

it('saves nothing when the copy details carry a bad value', async () => {
  const result = await submitNewFunko({ copy: { quantity: 0 } });

  expect(result.success).toBe(false);
  expect(isNewFunkoStored()).toBe(false);
});

it('saves nothing when no collection is picked', async () => {
  const result = await submitNewFunko({ collectionIds: [] });

  expect(result.success).toBe(false);
  expect(isNewFunkoStored()).toBe(false);
});

it('deletes the new funko again and says why when the image upload fails', async () => {
  server.use(http.post(`${TEST_BASE_API_URL}/entries/:entryId/images`, failWith500));

  const result = await submitNewFunko();

  // The server's own reason is shown when it gives one.
  expect(result).toMatchObject({ success: false, error: { message: 'Something went wrong' } });
  expect(isNewFunkoStored()).toBe(false);
});

it('points at the half-saved funko when even the undo fails', async () => {
  server.use(
    http.post(`${TEST_BASE_API_URL}/entries/:entryId/images`, failWith500),
    http.delete(`${TEST_BASE_API_URL}/funkos/:funkoId`, failWith500),
  );

  const result = await submitNewFunko();
  const halfSaved = mockStore.funkos.find((funko) => funko.name === NEW_FUNKO_NAME);

  expect(halfSaved).toBeDefined();
  expect(result).toMatchObject({ success: false, error: { existingId: halfSaved?.id } });
});
