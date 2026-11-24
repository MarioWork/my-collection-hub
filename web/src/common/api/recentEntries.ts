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
import gameService, { GameApiSortingFields } from '@services/gameService/gameService';
import statueService, { StatueApiSortingFields } from '@services/statueService/statueService';

// How many of a section's newest entries a section's home shows, and the Home page asks each section for.
export const RECENT_ENTRIES_PAGE_SIZE = '12';

export const RECENT_ENTRIES_COUNT = Number(RECENT_ENTRIES_PAGE_SIZE);

const NEWEST_FIRST_PAGE = {
  pagination: { page: DEFAULT_FIRST_PAGE, size: RECENT_ENTRIES_PAGE_SIZE },
  direction: SortingDirectionUtil.DESC,
};

// One section's newest page of entries, as its own list service answers it.
type NewestPageReader<Section extends SectionUtil> = () => Promise<{ data: RecentEntryItemsUtil[Section][] }>;

// Each section's list service, asked for its newest page. A new section adds its reader here (the mapped type fails
// to compile until it does).
const NEWEST_PAGE_READERS: { [Section in SectionUtil]: NewestPageReader<Section> } = {
  [SectionUtil.FUNKO]: () =>
    funkoService.getFunkos({ ...NEWEST_FIRST_PAGE, sortingField: FunkoApiSortingFields.CREATION_DATE }),
  [SectionUtil.STATUES]: () =>
    statueService.getStatues({ ...NEWEST_FIRST_PAGE, sortingField: StatueApiSortingFields.CREATION_DATE }),
  [SectionUtil.MEDIA]: () =>
    mediaService.getMediaTitles({ ...NEWEST_FIRST_PAGE, sortingField: MediaApiSortingFields.CREATION_DATE }),
  [SectionUtil.GAMES]: () =>
    gameService.getGames({ ...NEWEST_FIRST_PAGE, sortingField: GameApiSortingFields.CREATION_DATE }),
  [SectionUtil.BOOKS]: () =>
    bookService.getBooks({ ...NEWEST_FIRST_PAGE, sortingField: BookApiSortingFields.CREATION_DATE }),
  [SectionUtil.LEGO]: () =>
    legoSetService.getLegoSets({ ...NEWEST_FIRST_PAGE, sortingField: LegoSetApiSortingFields.CREATION_DATE }),
};

// One section's recent entries, read and tagged with the section their cards are drawn for.
type RecentEntriesReader<Section extends SectionUtil> = () => Promise<RecentEntryOfUtil<Section>[]>;

function recentEntriesReader<Section extends SectionUtil>(section: Section): RecentEntriesReader<Section> {
  return async () => {
    const page = await NEWEST_PAGE_READERS[section]();

    return page.data.map((entry) => ({ section, id: entry.id, createdAt: entry.createdAt, item: entry }));
  };
}

const RECENT_ENTRIES_READERS: { [Section in SectionUtil]: RecentEntriesReader<Section> } = {
  [SectionUtil.FUNKO]: recentEntriesReader(SectionUtil.FUNKO),
  [SectionUtil.STATUES]: recentEntriesReader(SectionUtil.STATUES),
  [SectionUtil.MEDIA]: recentEntriesReader(SectionUtil.MEDIA),
  [SectionUtil.GAMES]: recentEntriesReader(SectionUtil.GAMES),
  [SectionUtil.BOOKS]: recentEntriesReader(SectionUtil.BOOKS),
  [SectionUtil.LEGO]: recentEntriesReader(SectionUtil.LEGO),
};

// One section's newest entries, newest first: a section's home shows its own, the Home page mixes every section's.
export function recentEntriesOf(section: SectionUtil): Promise<RecentEntryUtil[]> {
  return RECENT_ENTRIES_READERS[section]();
}
