// What the Statues, Media, Games, Lego and Books seeds share: their tags, copies and placeholder images, built from
// rows that name each other (an entry, a tag) the way api/prisma/seedData/ does.
import type { SectionUtil } from '@app-types/utility';
import { DEFAULT_CURRENCY } from '@utils/moneyUtils';
import { createExtraEntries, createExtraImages, createExtraItems } from './mockExtraEntries';
import { createMockImageUrls, MOCK_IMAGE_SIZE_BYTES } from './mockImageUtils';
import type {
  MockEntryRow,
  MockImageRow,
  MockItemRow,
  MockNamedRow,
  MockSeedCollectionName,
  MockSeedEntry,
  MockSeedItem,
  MockTagRow,
  SectionSeedRows,
  SectionSeedStart,
} from './mockStore.type';
import { mockDate } from './mockStoreUtils';

export const OWNED_NAME: MockSeedCollectionName = 'Owned';
export const WISHLIST_NAME: MockSeedCollectionName = 'Wishlist';
// An entry gets one placeholder image unless its seed row says how many (0 for none), as in the API's seed.
const DEFAULT_IMAGE_COUNT = 1;

export function sectionTagRows(section: SectionUtil, names: string[], firstId: number): MockTagRow[] {
  return names.map((name, index) => ({
    id: firstId + index,
    section,
    name,
    notes: null,
    createdAt: mockDate(index),
    updatedAt: mockDate(index),
  }));
}

// A name the seed rows use that matches no row is a typo there: fail loudly rather than seed a broken store.
function idNamed(rows: MockNamedRow[], kind: string, name: string): number {
  const row = rows.find((candidate) => candidate.name === name);

  if (!row) throw new Error(`Mock seed names an unknown ${kind}: "${name}"`);

  return row.id;
}

export function sectionItemRows(
  entries: MockEntryRow[],
  seedItems: MockSeedItem[],
  tags: MockTagRow[],
  start: SectionSeedStart,
): MockItemRow[] {
  return seedItems.map((seed, index) => {
    const entry = entries.find((candidate) => candidate.name === seed.entry);

    if (!entry) throw new Error(`Mock seed names an unknown entry: "${seed.entry}"`);

    const isOwned = seed.collection === OWNED_NAME;

    return {
      id: start.itemId + index,
      collectionId: isOwned ? start.ownedCollectionId : start.wishlistCollectionId,
      entryId: entry.id,
      quantity: seed.quantity ?? 1,
      condition: seed.condition ?? null,
      purchasePriceCents: seed.priceCents ?? null,
      purchaseCurrency: DEFAULT_CURRENCY,
      purchasedAt: seed.purchasedAt ?? null,
      notes: seed.notes ?? null,
      tagIds: (seed.tags ?? []).map((name) => idNamed(tags, 'tag', name)),
      createdAt: entry.createdAt,
      updatedAt: entry.createdAt,
    };
  });
}

// Each entry's images: as many as its seed row (found by name) asks for.
export function sectionImageRows(entries: MockEntryRow[], seeds: MockSeedEntry[], firstId: number): MockImageRow[] {
  let nextId = firstId;

  return entries.flatMap((entry) => {
    const imageCount = seeds.find((seed) => seed.name === entry.name)?.imageCount ?? DEFAULT_IMAGE_COUNT;

    return Array.from({ length: imageCount }, (_, position) => {
      const id = nextId;

      nextId += 1;

      return {
        id,
        entryId: entry.id,
        position,
        sizeBytes: MOCK_IMAGE_SIZE_BYTES,
        createdAt: entry.createdAt,
        ...createMockImageUrls(entry.name, id),
      };
    });
  });
}

type SectionEntryRows<Row> = { entries: Row[]; items: MockItemRow[]; images: MockImageRow[] };

// A section's entries, copies and images: the seed rows, then the generated ones for `yarn dev:big`.
export function sectionEntryRows<Row extends MockEntryRow & { updatedAt: string }>(
  seededEntries: Row[],
  seeds: MockSeedEntry[],
  seedItems: MockSeedItem[],
  tags: MockTagRow[],
  start: SectionSeedStart,
): SectionEntryRows<Row> {
  const seededItems = sectionItemRows(seededEntries, seedItems, tags, start);
  const seededImages = sectionImageRows(seededEntries, seeds, start.imageId);
  const extraEntries = createExtraEntries(seededEntries, start.entryId + seededEntries.length);

  return {
    entries: [...seededEntries, ...extraEntries],
    items: [...seededItems, ...createExtraItems(extraEntries, start.itemId + seededItems.length, start)],
    images: [...seededImages, ...createExtraImages(extraEntries, start.imageId + seededImages.length)],
  };
}

// The next section's start: after every row this section made.
export function startAfter(
  start: SectionSeedStart,
  rows: SectionSeedRows,
  collectionIds: Pick<SectionSeedStart, 'ownedCollectionId' | 'wishlistCollectionId'>,
): SectionSeedStart {
  return {
    entryId: start.entryId + rows.entries.length,
    categoryId: start.categoryId + rows.categories.length,
    tagId: start.tagId + rows.tags.length,
    itemId: start.itemId + rows.items.length,
    imageId: start.imageId + rows.images.length,
    ...collectionIds,
  };
}
