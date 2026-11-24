import { z } from 'zod';

// The app's five fixed sections (docs/adr/0004-fixed-sections.md). Matches the `Section` enum in
// prisma/schema.prisma; the repositories fail to compile if the two drift apart.
export const SECTIONS = ['FUNKO', 'STATUES', 'BOOKS', 'MEDIA', 'LEGO'] as const;
export type Section = (typeof SECTIONS)[number];

// The section every funko's entry belongs to.
export const FUNKO_SECTION = 'FUNKO' satisfies Section;

// The section whose entries are statues.
export const STATUES_SECTION = 'STATUES' satisfies Section;

// The section whose entries are films, series, games and music: titles.
export const MEDIA_SECTION = 'MEDIA' satisfies Section;

// The section whose entries are Lego sets.
export const LEGO_SECTION = 'LEGO' satisfies Section;

// The section whose entries are books.
export const BOOKS_SECTION = 'BOOKS' satisfies Section;

// Each section's own name, as the app shows it ("the Statues section").
export const SECTION_NAMES: Record<Section, string> = {
  FUNKO: 'Funko',
  STATUES: 'Statues',
  BOOKS: 'Books',
  MEDIA: 'Media',
  LEGO: 'Lego',
};

// What one entry of each section is called in a message ("Statue 4 not found", "The statue is in ...").
export const SECTION_ENTRY_NOUNS: Record<Section, string> = {
  FUNKO: 'Funko',
  STATUES: 'Statue',
  BOOKS: 'Book',
  MEDIA: 'Title',
  LEGO: 'Set',
};

// The same, for several ("Statues still use this maker").
export const SECTION_ENTRY_PLURALS: Record<Section, string> = {
  FUNKO: 'Funkos',
  STATUES: 'Statues',
  BOOKS: 'Books',
  MEDIA: 'Titles',
  LEGO: 'Sets',
};

// What each section calls its categories in a message ("Sets still use this theme").
export const SECTION_CATEGORY_NOUNS: Record<Section, string> = {
  FUNKO: 'category',
  STATUES: 'category',
  BOOKS: 'category',
  MEDIA: 'category',
  LEGO: 'theme',
};

// What a request that takes a section (`?section=` on a list, `section` in a create body) means when it names
// none: Funko, the first section.
export const DEFAULT_SECTION: Section = FUNKO_SECTION;

export const SectionSchema = z.enum(SECTIONS);

// `?section=` on a list, or `section` in a create body; absent means Funko.
export const SectionWithDefaultSchema = SectionSchema.default(DEFAULT_SECTION);

const LIST_SEPARATOR = ',';

// `?section=FUNKO,BOOKS` (one request across several sections); absent means Funko. Each must be a section.
export const SectionListQuerySchema = z
  .string()
  .trim()
  .min(1)
  .transform((value) => [...new Set(value.split(LIST_SEPARATOR).map((part) => part.trim()))])
  .pipe(z.array(SectionSchema))
  .default([DEFAULT_SECTION]);
