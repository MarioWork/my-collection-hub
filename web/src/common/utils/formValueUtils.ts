import { string } from 'yup';

// An entry form's fields hold text: a select's value is the picked id (or fixed value) as a string, a typed number is
// its digits. NONE is the value of an empty one.
export const NONE = '';

const WHOLE_NUMBER_PATTERN = /^\d+$/;

// A form value back to a number for the payload, or null when empty.
export function numberOrNull(value: string): number | null {
  const trimmed = value.trim();

  return trimmed === NONE ? null : Number(trimmed);
}

// A form value back to text for the payload, or null when empty.
export function textOrNull(value: string): string | null {
  const trimmed = value.trim();

  return trimmed === NONE ? null : trimmed;
}

// A number (an id, a year, a count) as the form holds it, or NONE when there is none.
export function numberText(value: number | null | undefined): string {
  return value === null || value === undefined ? NONE : String(value);
}

// An optional whole number typed as text (a year, a piece count, a volume): empty, or digits from min to max.
export function optionalWholeNumberText(message: string, min: number, max = Number.MAX_SAFE_INTEGER) {
  return string()
    .trim()
    .defined()
    .test('whole-number', message, (value) => {
      if (value === NONE) return true;

      const number = Number(value);

      return WHOLE_NUMBER_PATTERN.test(value) && number >= min && number <= max;
    });
}
