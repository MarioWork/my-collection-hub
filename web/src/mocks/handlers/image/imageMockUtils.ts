import type { ImageListEntryApiModel } from '@app-types/models';
import { SectionUtil } from '@app-types/utility';
import { badRequest, VALIDATION_MESSAGE } from '@mocks/mockResponses';
import { isSection } from '@mocks/mockStoreUtils';
import { ImageApiSearchFields } from '@services/imageService/imageService';
import { findEntryRow } from '@mocks/mockEntries';
import { mockStore } from '@mocks/mockStore';
import type { MockImageRow } from '@mocks/mockStore.type';
import { looseImageMock } from './models/imageMockModel.mock';

const STORED_SIZES = 3;
export const MAIN_POSITION = 0;

// What tells an entry apart in its section, as the API reads it: a funko's number, a set's number, a book's ISBN;
// null for a statue, a title or a game, or an entry that left it empty.
const SECTION_CODES: Record<SectionUtil, (entryId: number) => string | null> = {
  [SectionUtil.FUNKO]: (entryId) => mockStore.funkos.find((row) => row.id === entryId)?.number ?? null,
  [SectionUtil.LEGO]: (entryId) => mockStore.legoSets.find((row) => row.id === entryId)?.setNumber ?? null,
  [SectionUtil.BOOKS]: (entryId) => mockStore.books.find((row) => row.id === entryId)?.isbn ?? null,
  [SectionUtil.STATUES]: () => null,
  [SectionUtil.MEDIA]: () => null,
  [SectionUtil.GAMES]: () => null,
};

export function entryCodeOf(entryId: number, section: SectionUtil): string | null {
  return SECTION_CODES[section](entryId);
}

function toListEntry(image: MockImageRow): ImageListEntryApiModel {
  const entry = findEntryRow(image.entryId);

  return {
    key: `${image.entryId}/${image.id}`,
    id: image.id,
    entry: entry
      ? { id: entry.id, section: entry.section, name: entry.name, code: entryCodeOf(entry.id, entry.section) }
      : null,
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

// The API's 400 for a `section` that is not one of the sections; undefined when it is fine (or absent).
export function sectionRefusal(params: URLSearchParams): Response | undefined {
  const section = params.get(ImageApiSearchFields.SECTION);

  if (section === null || isSection(section)) return undefined;

  return badRequest(VALIDATION_MESSAGE);
}

// The `section` filter, matched whole: every image passes when the request does not send it, a loose file never.
export function isInSection(image: ImageListEntryApiModel, params: URLSearchParams): boolean {
  const section = params.get(ImageApiSearchFields.SECTION);

  return section === null || image.entry?.section === section;
}

// What `q` looks in, as the API reads it: the entry's name and code, and the file name.
export const imageSearchText = (image: ImageListEntryApiModel) =>
  `${image.entry?.name ?? ''} ${image.entry?.code ?? ''} ${image.fileName}`;

// What GET /images holds in mock mode: every mock entry's image as a row, plus the one loose file.
export function allImageEntries(): ImageListEntryApiModel[] {
  return [...mockStore.images.map(toListEntry), looseImageMock];
}
