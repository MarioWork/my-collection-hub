// An entry's details rows → its section's tagged details, as an item response carries them.
import type { Section } from '../../../lib/sections.ts';
import type { EntryDetailsRow } from './items.repository.ts';
import type { EntryDetails } from './items.schema.ts';

// Each section reads its own details row; undefined when the row is missing (never, for an entry of that section).
type DetailsReader = (row: EntryDetailsRow) => EntryDetails | undefined;

function funkoDetails({ funkoDetails: details }: EntryDetailsRow): EntryDetails | undefined {
  if (!details) return undefined;

  return { section: 'FUNKO', ...details };
}

function statueDetails({ statueDetails: details }: EntryDetailsRow): EntryDetails | undefined {
  if (!details) return undefined;

  return { section: 'STATUES', ...details };
}

function bookDetails({ bookDetails: details }: EntryDetailsRow): EntryDetails | undefined {
  if (!details) return undefined;

  return { section: 'BOOKS', ...details };
}

function mediaDetails({ mediaDetails: details }: EntryDetailsRow): EntryDetails | undefined {
  if (!details) return undefined;

  return { section: 'MEDIA', ...details };
}

function legoDetails({ legoDetails: details }: EntryDetailsRow): EntryDetails | undefined {
  if (!details) return undefined;

  return { section: 'LEGO', ...details };
}

const DETAILS_READERS: Record<Section, DetailsReader> = {
  FUNKO: funkoDetails,
  STATUES: statueDetails,
  BOOKS: bookDetails,
  MEDIA: mediaDetails,
  LEGO: legoDetails,
};

// The details of an entry of that section, or undefined when it has none.
export function toEntryDetails(section: Section, row: EntryDetailsRow | undefined): EntryDetails | undefined {
  if (!row) return undefined;

  return DETAILS_READERS[section](row);
}
