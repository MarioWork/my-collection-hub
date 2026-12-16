import { NOT_SET } from '@utils/summaryUtils';
import type { ImageEntryApiModel, ImageListEntryApiModel } from '@app-types/models';
import { SectionUtil, SortingDirectionUtil } from '@app-types/utility';
import type { FilterOption } from '@components/SelectFilter';
import type { SortField } from '@components/SortSelect';
import { ImageApiSortingFields } from '@services/imageService/imageService';
import { FALSE_VALUE, TRUE_VALUE } from '@utils/listParamsUtils';
import { formatDateTime } from '@utils/dateUtils';
import { LIVE_SECTIONS, SECTION_LABELS } from '@utils/sectionUtils';
import { ALPHABETICAL_LABELS, DATE_LABELS, SIZE_LABELS } from '@utils/sortUtils';

export const IMAGE_PAGE_SIZE = '50';
export const IMAGE_GROUP_PAGE_SIZE = '25';

// The URL param a chosen view lives in; with none, the last view picked, saved on this device (layoutUtils).
export const IMAGE_VIEW_PARAM = 'view';

// Placeholder rows while the next page loads, column by column like the real ones.
export const IMAGE_SKELETON_COLUMNS = ['', 'hidden @3xl:table-cell', '', 'hidden @3xl:table-cell'];

// All three stored sizes (2000 / 1200 / 480 px) on disk: fewer means some went missing.
export const COMPLETE_SIZE_COUNT = 3;

// Biggest files first by default: the page is mostly for finding what takes up space.
export const IMAGE_SORT_FIELDS: SortField[] = [
  {
    field: ImageApiSortingFields.SIZE,
    label: 'Size',
    defaultDirection: SortingDirectionUtil.DESC,
    directionLabels: SIZE_LABELS,
  },
  {
    field: ImageApiSortingFields.CREATION_DATE,
    label: 'Date added',
    defaultDirection: SortingDirectionUtil.DESC,
    directionLabels: DATE_LABELS,
  },
  {
    field: ImageApiSortingFields.NAME,
    label: 'Name',
    defaultDirection: SortingDirectionUtil.ASC,
    directionLabels: ALPHABETICAL_LABELS,
  },
];

export const HAS_ENTRY_OPTIONS: FilterOption[] = [
  { value: TRUE_VALUE, label: 'Being used' },
  { value: FALSE_VALUE, label: 'Not being used' },
];

// One option per section given, in that order: the Section filter offers the shown ones (useVisibleSections).
export function sectionOptionsOf(sections: readonly SectionUtil[]): FilterOption[] {
  return sections.map((section) => ({ value: section, label: SECTION_LABELS[section] }));
}

// Every section's option: a filter already in the URL keeps its chip even if its section is hidden.
export const ALL_SECTION_OPTIONS: FilterOption[] = sectionOptionsOf(LIVE_SECTIONS);

const NO_ENTRY = 'No entry';

// How each section writes its code after the name: "#421" (a funko's number), "Set 10294", "ISBN 9780441013593".
// Statues, titles and games have no code, so their entries go by name alone.
const SECTION_CODE_SUFFIXES: Record<SectionUtil, (code: string) => string> = {
  [SectionUtil.FUNKO]: (code) => ` #${code}`,
  [SectionUtil.LEGO]: (code) => ` · Set ${code}`,
  [SectionUtil.BOOKS]: (code) => ` · ISBN ${code}`,
  [SectionUtil.STATUES]: () => '',
  [SectionUtil.MEDIA]: () => '',
  [SectionUtil.GAMES]: () => '',
};

// "Eleven #421", "Titanic · Set 10294", "Dune · ISBN 9780441013593", or "Hulkbuster" (an entry with no code). Every
// row, group and preview on the page names its entry through this one.
export function entryTitle(entry: ImageEntryApiModel): string {
  if (!entry.code) return entry.name;

  return `${entry.name}${SECTION_CODE_SUFFIXES[entry.section](entry.code)}`;
}

// The entry's title, or "No entry" for a loose file.
export function imageTitle({ entry }: ImageListEntryApiModel): string {
  if (!entry) return NO_ENTRY;

  return entryTitle(entry);
}

type ReadableSize = { width: number; height: number };

function readableSizes(images: ImageListEntryApiModel[]): ReadableSize[] {
  return images.flatMap(({ width, height }) => (width && height ? [{ width, height }] : []));
}

function sizeText({ width, height }: ReadableSize): string {
  return `${width} × ${height}`;
}

// "2000 × 2667", or a dash when it could not be read.
export function imageDimensions(image: ImageListEntryApiModel): string {
  const { width, height } = image;

  if (!width || !height) return NOT_SET;

  return sizeText({ width, height });
}

// A group row's dimensions: the size its images share, "800 × 600 to 2000 × 2667" (smallest to largest, by pixel
// count) when they differ, or a dash when none could be read.
export function groupDimensions(images: ImageListEntryApiModel[]): string {
  const bySize = readableSizes(images).sort(
    (first, second) => first.width * first.height - second.width * second.height,
  );
  const smallest = bySize.at(0);
  const largest = bySize.at(-1);

  if (!smallest || !largest) return NOT_SET;

  const isOneSize = sizeText(smallest) === sizeText(largest);

  if (isOneSize) return sizeText(smallest);

  return `${sizeText(smallest)} to ${sizeText(largest)}`;
}

// When it was uploaded; a loose file only has the time it was last written.
export function imageUploadText(image: ImageListEntryApiModel): string {
  const dateTime = formatDateTime(image.createdAt);
  const isLooseFile = image.id === null;

  if (isLooseFile) return dateTime;

  return `Uploaded on ${dateTime}`;
}
