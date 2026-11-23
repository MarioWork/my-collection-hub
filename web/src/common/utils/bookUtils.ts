import { mixed, number, string } from 'yup';
import { BOOK_FORMAT_LABELS, BookFormatUtil } from '@app-types/utility';
import { fixedSetOptions } from './fixedSetUtils';

// The API's cap on every entry's name.
const BOOK_NAME_MAX_LENGTH = 150;

// How many books a catalogue page holds.
export const BOOK_PAGE_SIZE = '24';

// Room for an ISBN-13 typed with hyphens and spaces (the API's cap).
const ISBN_INPUT_MAX_LENGTH = 30;

// ISBNs are sent and compared without hyphens or spaces, with an ISBN-10's X in upper case. Keep in step with
// api/src/modules/books/books.isbn.ts.
const ISBN_SEPARATORS = /[\s-]/g;

// Ten characters (nine digits and a digit or X) or thirteen digits.
const ISBN_PATTERN = /^(\d{9}[\dX]|\d{13})$/;

export const ISBN_MESSAGE = 'An ISBN is 10 or 13 digits (an ISBN-10 may end in X)';

export function normalizeIsbn(value: string): string {
  return value.replace(ISBN_SEPARATORS, '').toUpperCase();
}

// For a typed field: empty (no ISBN), or one that is 10 or 13 digits once the hyphens and spaces are gone.
export function isIsbnOrEmpty(value: string): boolean {
  const normalized = normalizeIsbn(value);

  return normalized.length === 0 || ISBN_PATTERN.test(normalized);
}

type BookSeriesFacts = { series: { name: string } | null; volumeNumber: number | null };

// The series and the volume as one short line: "Discworld, vol. 1", "Discworld", "Vol. 3", or nothing.
export function bookSeriesLine({ series, volumeNumber }: BookSeriesFacts): string | undefined {
  const hasVolume = volumeNumber !== null;

  if (series && hasVolume) return `${series.name}, vol. ${volumeNumber}`;
  if (series) return series.name;
  if (hasVolume) return `Vol. ${volumeNumber}`;

  return undefined;
}

export const bookNameSchema = string()
  .trim()
  .required('Name is required')
  .max(BOOK_NAME_MAX_LENGTH, `Name must be at most ${BOOK_NAME_MAX_LENGTH} characters`);

// A category, author or series: optional, null when left empty.
export const bookOptionalIdSchema = number().integer().positive().nullable().defined();

// Optional; typed with or without hyphens, sent without them. Empty is null.
export const bookIsbnSchema = string()
  .max(ISBN_INPUT_MAX_LENGTH, ISBN_MESSAGE)
  .transform((value: string | null) => {
    if (value === null) return null;

    const normalized = normalizeIsbn(value);

    return normalized.length > 0 ? normalized : null;
  })
  .matches(ISBN_PATTERN, ISBN_MESSAGE)
  .nullable()
  .defined();

export const bookFormatSchema = mixed<BookFormatUtil>().oneOf(Object.values(BookFormatUtil)).nullable().defined();

// What the form and the request say about a volume number the API would refuse.
export const BOOK_VOLUME_MESSAGE = 'A volume number is a whole number, 1 or more';

const WHOLE_NUMBER_PATTERN = /^\d+$/;

// For a typed field: empty (no volume), or a whole number of 1 or more.
export function isVolumeNumberOrEmpty(value: string): boolean {
  const trimmed = value.trim();

  return trimmed.length === 0 || (WHOLE_NUMBER_PATTERN.test(trimmed) && Number(trimmed) > 0);
}

export const bookVolumeNumberSchema = number()
  .integer(BOOK_VOLUME_MESSAGE)
  .positive(BOOK_VOLUME_MESSAGE)
  .nullable()
  .defined();

// The four formats as the form's dropdown and the list's filter offer them.
export const BOOK_FORMAT_OPTIONS = fixedSetOptions(BOOK_FORMAT_LABELS);
