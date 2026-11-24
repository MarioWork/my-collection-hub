import type {
  BookApiModel,
  FunkoApiModel,
  LegoSetApiModel,
  GameApiModel,
  MediaTitleApiModel,
  StatueApiModel,
} from '@app-types/models';
import type { SectionUtil } from './sectionUtil.type';

// What each live section's recent entry carries for its card: a funko for Funko, a statue for Statues, a title for
// Media, a game for Games, a book for Books, a set for Lego. A new section adds its entry here (the mapped types below fail to compile
// until it does).
export type RecentEntryItemsUtil = {
  [SectionUtil.FUNKO]: FunkoApiModel;
  [SectionUtil.STATUES]: StatueApiModel;
  [SectionUtil.MEDIA]: MediaTitleApiModel;
  [SectionUtil.GAMES]: GameApiModel;
  [SectionUtil.BOOKS]: BookApiModel;
  [SectionUtil.LEGO]: LegoSetApiModel;
};

// One recent entry of one section.
export type RecentEntryOfUtil<Section extends SectionUtil> = {
  section: Section;
  id: number;
  createdAt: string;
  item: RecentEntryItemsUtil[Section];
};

// One recent entry from any live section: on the Home page (every section) and a section's home (its own).
export type RecentEntryUtil = { [Section in SectionUtil]: RecentEntryOfUtil<Section> }[SectionUtil];
