import {
  DEFAULT_FIRST_PAGE,
  SectionUtil,
  SortingDirectionUtil,
  type RecentEntryItemsUtil,
  type RecentEntryOfUtil,
  type RecentEntryUtil,
} from '@app-types/utility';
import bookService, { BookApiSortingFields } from '@services/bookService/bookService';
import funkoService, { FunkoApiSortingFields } from '@services/funkoService/funkoService';
import legoSetService, { LegoSetApiSortingFields } from '@services/legoSetService/legoSetService';
import mediaService, { MediaApiSortingFields } from '@services/mediaService/mediaService';
import statueService, { StatueApiSortingFields } from '@services/statueService/statueService';

// How many of a section's newest entries a section's home shows, and the Home page asks each section for.
export const RECENT_ENTRIES_PAGE_SIZE = '12';

export const RECENT_ENTRIES_COUNT = Number(RECENT_ENTRIES_PAGE_SIZE);

const NEWEST_FIRST_PAGE = {
  pagination: { page: DEFAULT_FIRST_PAGE, size: RECENT_ENTRIES_PAGE_SIZE },
  direction: SortingDirectionUtil.DESC,
};

// One section's newest page as recent entries, each tagged with the section its card is drawn for.
function asRecentEntries<Section extends SectionUtil>(
  section: Section,
  entries: RecentEntryItemsUtil[Section][],
): RecentEntryOfUtil<Section>[] {
  return entries.map((entry) => ({ section, id: entry.id, createdAt: entry.createdAt, item: entry }));
}

// Each section's newest page, asked of its own list service. A new section adds its reader here.
const NEWEST_PAGE_READERS: Record<SectionUtil, () => Promise<RecentEntryUtil[]>> = {
  [SectionUtil.FUNKO]: async () => {
    const page = await funkoService.getFunkos({
      ...NEWEST_FIRST_PAGE,
      sortingField: FunkoApiSortingFields.CREATION_DATE,
    });

    return asRecentEntries(SectionUtil.FUNKO, page.data);
  },
  [SectionUtil.STATUES]: async () => {
    const page = await statueService.getStatues({
      ...NEWEST_FIRST_PAGE,
      sortingField: StatueApiSortingFields.CREATION_DATE,
    });

    return asRecentEntries(SectionUtil.STATUES, page.data);
  },
  [SectionUtil.MEDIA]: async () => {
    const page = await mediaService.getMediaTitles({
      ...NEWEST_FIRST_PAGE,
      sortingField: MediaApiSortingFields.CREATION_DATE,
    });

    return asRecentEntries(SectionUtil.MEDIA, page.data);
  },
  [SectionUtil.BOOKS]: async () => {
    const page = await bookService.getBooks({ ...NEWEST_FIRST_PAGE, sortingField: BookApiSortingFields.CREATION_DATE });

    return asRecentEntries(SectionUtil.BOOKS, page.data);
  },
  [SectionUtil.LEGO]: async () => {
    const page = await legoSetService.getLegoSets({
      ...NEWEST_FIRST_PAGE,
      sortingField: LegoSetApiSortingFields.CREATION_DATE,
    });

    return asRecentEntries(SectionUtil.LEGO, page.data);
  },
};

// One section's newest entries, newest first: a section's home shows its own, the Home page mixes every section's.
export function recentEntriesOf(section: SectionUtil): Promise<RecentEntryUtil[]> {
  return NEWEST_PAGE_READERS[section]();
}
