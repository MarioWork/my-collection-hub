// The app's six fixed sections. Mirrors SECTIONS in api/src/lib/sections.ts.
export const SectionUtil = {
  FUNKO: 'FUNKO',
  STATUES: 'STATUES',
  BOOKS: 'BOOKS',
  MEDIA: 'MEDIA',
  GAMES: 'GAMES',
  LEGO: 'LEGO',
} as const;
export type SectionUtil = (typeof SectionUtil)[keyof typeof SectionUtil];
