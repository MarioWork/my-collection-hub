// Generated entries for `yarn dev:big`: every section gets VITE_MOCK_EXTRA_FUNKOS more entries, copies of its seed
// rows with a running number, so long lists and paging can be tried. None in tests and normal mock mode.
import { DEFAULT_CURRENCY } from '@utils/moneyUtils';
import { createMockImageUrls } from './mockImageUtils';
import type { MockEntryRow, MockImageRow, MockItemRow } from './mockStore.type';
import { mockDate, mockEnv } from './mockStoreUtils';

// One to six images of varied sizes, like a real shelf.
const EXTRA_MAX_IMAGES = 6;
const EXTRA_BASE_IMAGE_BYTES = 120_000;
const EXTRA_IMAGE_BYTES_STEP = 37_000;
const EXTRA_IMAGE_BYTES_SPREAD = 9;
const EXTRA_OWNED_EVERY = 2;
const EXTRA_WISHLIST_EVERY = 7;

type ExtraEntryRow = MockEntryRow & { updatedAt: string };
type ExtraCollectionIds = { ownedCollectionId: number; wishlistCollectionId: number };
// A generated entry and one collection it gets a copy in.
type ExtraMembership = { entry: MockEntryRow; collectionId: number };

// How many generated entries each section gets.
export const extraEntryCount = Number(mockEnv.VITE_MOCK_EXTRA_FUNKOS ?? 0) || 0;

// "Groot 37": a seed row of the section again, with a running number in its name and the next id and date.
export function createExtraEntries<Row extends ExtraEntryRow>(
  seedRows: Row[],
  firstId: number,
  firstDateIndex: number,
): Row[] {
  return Array.from({ length: extraEntryCount }, (_, offset) => offset).flatMap((offset) => {
    const seed = seedRows[offset % seedRows.length];
    const date = mockDate(firstDateIndex + offset);

    if (!seed) return [];

    return [{ ...seed, id: firstId + offset, name: `${seed.name} ${offset + 1}`, createdAt: date, updatedAt: date }];
  });
}

export function createExtraImages(entries: MockEntryRow[], firstId: number): MockImageRow[] {
  let nextId = firstId;

  return entries.flatMap((entry, entryIndex) =>
    Array.from({ length: (entryIndex % EXTRA_MAX_IMAGES) + 1 }, (_, position) => {
      const id = nextId;
      const sizeSpread = (entryIndex + position) % EXTRA_IMAGE_BYTES_SPREAD;

      nextId += 1;

      return {
        id,
        entryId: entry.id,
        position,
        sizeBytes: EXTRA_BASE_IMAGE_BYTES + sizeSpread * EXTRA_IMAGE_BYTES_STEP,
        createdAt: entry.createdAt,
        ...createMockImageUrls(entry.name, id),
      };
    }),
  );
}

// Every other generated entry is owned, every seventh wishlisted.
export function createExtraItems(
  entries: MockEntryRow[],
  firstId: number,
  collectionIds: ExtraCollectionIds,
): MockItemRow[] {
  const memberships = entries.flatMap((entry, entryIndex): ExtraMembership[] => [
    ...(entryIndex % EXTRA_OWNED_EVERY === 0 ? [{ entry, collectionId: collectionIds.ownedCollectionId }] : []),
    ...(entryIndex % EXTRA_WISHLIST_EVERY === 0 ? [{ entry, collectionId: collectionIds.wishlistCollectionId }] : []),
  ]);

  return memberships.map(({ entry, collectionId }, offset) => ({
    id: firstId + offset,
    collectionId,
    entryId: entry.id,
    quantity: 1,
    condition: null,
    purchasePriceCents: null,
    purchaseCurrency: DEFAULT_CURRENCY,
    purchasedAt: null,
    notes: null,
    tagIds: [],
    createdAt: entry.createdAt,
    updatedAt: entry.createdAt,
  }));
}
