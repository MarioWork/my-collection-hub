import type {
  BookApiModel,
  FunkoApiModel,
  LegoSetApiModel,
  MediaTitleApiModel,
  StatueApiModel,
} from '@app-types/models';
import type { LiveSectionUtil, SectionUtil } from '@app-types/utility';

// What each live section's recent add carries for its card: a funko for Funko, a statue for Statues, a title for Media, a book
// for Books, a set for Lego. A new section adds its entry here (the mapped types below fail to compile until it does).
export type RecentAddItems = {
  [SectionUtil.FUNKO]: FunkoApiModel;
  [SectionUtil.STATUES]: StatueApiModel;
  [SectionUtil.MEDIA]: MediaTitleApiModel;
  [SectionUtil.BOOKS]: BookApiModel;
  [SectionUtil.LEGO]: LegoSetApiModel;
};

// One recent add of one section.
export type RecentAddOf<Section extends LiveSectionUtil> = {
  section: Section;
  id: number;
  createdAt: string;
  item: RecentAddItems[Section];
};

// One entry on the Home page's recent adds, from any live section.
export type RecentAdd = { [Section in LiveSectionUtil]: RecentAddOf<Section> }[LiveSectionUtil];
