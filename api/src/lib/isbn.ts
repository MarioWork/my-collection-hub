// ISBNs are stored and compared without hyphens or spaces, with an ISBN-10's check character X in upper case, so
// "978-0-552-13460-9" and "9780552134609" are the same book. Keep in step with web/src/common/utils/bookUtils.ts.
const SEPARATORS = /[\s-]/g;

// Ten characters (nine digits and a digit or X) or thirteen digits.
export const ISBN_PATTERN = /^(\d{9}[\dX]|\d{13})$/;

export function normalizeIsbn(value: string): string {
  return value.replace(SEPARATORS, '').toUpperCase();
}
