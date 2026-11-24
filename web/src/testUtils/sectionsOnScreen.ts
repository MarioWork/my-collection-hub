import { SectionUtil } from '@app-types/utility';

// Each section in its navigation order, with its name in the navigation and the name of its list, written out so the
// navigation tests check the words on screen rather than the constants that build them.
export const SECTIONS_ON_SCREEN = [
  [SectionUtil.FUNKO, 'Funko', 'Funkos'],
  [SectionUtil.STATUES, 'Statues', 'Statues'],
  [SectionUtil.MEDIA, 'Media', 'Titles'],
  [SectionUtil.GAMES, 'Games', 'Games'],
  [SectionUtil.LEGO, 'Lego', 'Sets'],
  [SectionUtil.BOOKS, 'Books', 'Books'],
] as const;

// Every section's name in the navigation, in order.
export const SECTION_NAMES = SECTIONS_ON_SCREEN.map(([, sectionName]) => sectionName);
