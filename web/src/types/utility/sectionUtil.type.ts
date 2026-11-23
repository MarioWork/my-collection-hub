// The app's five fixed sections. Mirrors SECTIONS in api/src/lib/sections.ts. The web still speaks only Funko: the
// API answers Funko when a request names no section.
export const SectionUtil = {
  FUNKO: 'FUNKO',
  STATUES: 'STATUES',
  BOOKS: 'BOOKS',
  MEDIA: 'MEDIA',
  LEGO: 'LEGO',
} as const;
export type SectionUtil = (typeof SectionUtil)[keyof typeof SectionUtil];
