import type { ImageListEntryApiModel } from '@app-types/models';
import { SectionUtil } from '@app-types/utility';
import { entryTitle, groupDimensions } from './imageListUtils';

type Size = { width: number | null; height: number | null };

it("titles an entry with its section's code, and by name alone when it has none", () => {
  const dune = { id: 7, name: 'Dune', section: SectionUtil.BOOKS, code: '9780441013593' };

  expect(entryTitle(dune)).toBe('Dune · ISBN 9780441013593');
  expect(entryTitle({ ...dune, code: null })).toBe('Dune');
  expect(entryTitle({ id: 8, name: 'Hulk', section: SectionUtil.STATUES, code: null })).toBe('Hulk');
});

const IMAGE: ImageListEntryApiModel = {
  key: '1/abc',
  id: 1,
  entry: null,
  fileName: 'abc-large.webp',
  width: 2000,
  height: 2667,
  sizeBytes: 350_000,
  sizeCount: 3,
  isMain: true,
  createdAt: '2026-01-05T09:30:00.000Z',
  url: null,
  mediumUrl: null,
  smallUrl: null,
  placeholder: null,
};

function imagesOfSizes(sizes: Size[]): ImageListEntryApiModel[] {
  return sizes.map((size, index) => ({ ...IMAGE, key: `1/${index}`, ...size }));
}

it('gives the size every image of the group shares', () => {
  const images = imagesOfSizes([
    { width: 2000, height: 2667 },
    { width: 2000, height: 2667 },
  ]);

  expect(groupDimensions(images)).toBe('2000 × 2667');
});

it('gives the smallest to the largest when the sizes differ', () => {
  const images = imagesOfSizes([
    { width: 2000, height: 1500 },
    { width: 800, height: 600 },
    { width: 2000, height: 2667 },
  ]);

  expect(groupDimensions(images)).toBe('800 × 600 to 2000 × 2667');
});

it('leaves out an image whose size could not be read', () => {
  const images = imagesOfSizes([
    { width: null, height: null },
    { width: 2000, height: 2667 },
  ]);

  expect(groupDimensions(images)).toBe('2000 × 2667');
});

it('shows a dash when no size could be read', () => {
  expect(groupDimensions(imagesOfSizes([{ width: null, height: null }]))).toBe('-');
});
