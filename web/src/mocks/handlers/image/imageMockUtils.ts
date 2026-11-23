import type { ImageListEntryApiModel } from '@app-types/models';
import { findEntryRow } from '@mocks/mockEntries';
import { mockStore } from '@mocks/mockStore';
import type { MockImageRow } from '@mocks/mockStore.type';
import { looseImageMock } from './models/imageMockModel.mock';

const STORED_SIZES = 3;
export const MAIN_POSITION = 0;

function toListEntry(image: MockImageRow): ImageListEntryApiModel {
  const entry = findEntryRow(image.entryId);
  const funko = mockStore.funkos.find((row) => row.id === image.entryId);

  return {
    key: `${image.entryId}/${image.id}`,
    id: image.id,
    entry: entry ? { id: entry.id, section: entry.section, name: entry.name, number: funko?.number ?? '' } : null,
    fileName: `image-${image.id}.webp`,
    width: image.width,
    height: image.height,
    sizeBytes: image.sizeBytes,
    sizeCount: STORED_SIZES,
    isMain: image.position === MAIN_POSITION,
    createdAt: image.createdAt,
    url: image.url,
    mediumUrl: image.mediumUrl,
    smallUrl: image.smallUrl,
    placeholder: image.placeholder,
  };
}

export const imageDisplayName = (entry: ImageListEntryApiModel) => entry.entry?.name ?? entry.fileName;

// What GET /images holds in mock mode: every mock entry's image as a row, plus the one loose file.
export function allImageEntries(): ImageListEntryApiModel[] {
  return [...mockStore.images.map(toListEntry), looseImageMock];
}
