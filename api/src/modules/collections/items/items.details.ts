// An entry's details rows → its section's tagged details, as an item response carries them.
import type { Section } from '../../../lib/sections.ts';
import type { EntryDetailsRow } from './items.repository.ts';
import type { EntryDetails } from './items.schema.ts';

// Which details row holds each section's facts. A new section adds its row here.
const DETAILS_KEYS = {
  FUNKO: 'funkoDetails',
  STATUES: 'statueDetails',
  BOOKS: 'bookDetails',
  MEDIA: 'mediaDetails',
  LEGO: 'legoDetails',
} as const satisfies Record<Section, keyof EntryDetailsRow>;

// The details of an entry of that section, or undefined when its details row is missing.
export function toEntryDetails(section: Section, row: EntryDetailsRow | undefined): EntryDetails | undefined {
  const details = row?.[DETAILS_KEYS[section]];

  if (!details) return undefined;

  // TypeScript cannot tie the row read to the section it was read for; DETAILS_KEYS pairs them, and the response
  // schema checks the result again.
  return { section, ...details } as EntryDetails;
}
