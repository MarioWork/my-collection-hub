// The checks every section's create and update bodies go through, as the API's schemas and services make them: the
// name, numbers in range, a value from a fixed set, and the managed-list ids a body points at.
import type { SectionUtil } from '@app-types/utility';
import { ENTRY_NAME_MAX_LENGTH } from '@utils/entryUtils';
import { SECTION_ENTRY_NOUNS, SECTION_LABELS } from '@utils/sectionUtils';
import { badRequest } from './mockResponses';
import type { MockSectionRow } from './mockStore.type';

type MockReferenceRow = MockSectionRow & { id: number };

// One id field of a body, and the rows it must point at: `label` names it in the 400 ("Maker 9 does not exist...").
export type MockReferenceCheck = { label: string; rows: () => MockReferenceRow[] };

// The id fields a body may set, each with the rows it must be one of.
export type MockReferenceChecks<Body> = Partial<Record<keyof Body, MockReferenceCheck>>;

function isUnset(value: unknown): value is null | undefined {
  return value === undefined || value === null;
}

// A name as the API's schemas keep it (trimmed), or undefined when they refuse it: missing, blank, or over `maxLength`.
export function validName(name: unknown, maxLength: number): string | undefined {
  if (typeof name !== 'string') return undefined;

  const trimmed = name.trim();
  const isInRange = trimmed.length > 0 && trimmed.length <= maxLength;

  return isInRange ? trimmed : undefined;
}

// The name an update leaves a row with: its current one when the body does not send one, undefined when the API
// would refuse what it sends.
export function updatedName(name: unknown, currentName: string, maxLength: number): string | undefined {
  return name === undefined ? currentName : validName(name, maxLength);
}

export function validEntryName(name: unknown): string | undefined {
  return validName(name, ENTRY_NAME_MAX_LENGTH);
}

export function updatedEntryName(name: unknown, currentName: string): string | undefined {
  return updatedName(name, currentName, ENTRY_NAME_MAX_LENGTH);
}

// An optional whole number in a range: left out and null pass.
export function isWholeNumberIn(value: unknown, min: number, max: number): boolean {
  if (isUnset(value)) return true;

  return Number.isInteger(value) && Number(value) >= min && Number(value) <= max;
}

// An optional value from a fixed set (a format, a type): left out and null pass.
export function isAllowedValue(value: unknown, allowed: readonly unknown[]): boolean {
  return isUnset(value) || allowed.includes(value);
}

// Whether a body sends only fields the section's schema knows: the API's schemas are strict, so any other is a 400.
export function hasOnlyFields(body: object, fields: readonly string[]): boolean {
  return Object.keys(body).every((field) => fields.includes(field));
}

// The API's 400 when a body points at a managed value (a category, maker, author...) that is not one of the section's;
// undefined when every id it sends is.
export function referenceRefusal<Body extends object>(
  section: SectionUtil,
  body: Body,
  checks: MockReferenceChecks<Body>,
): Response | undefined {
  for (const [field, check] of Object.entries(checks) as [keyof Body, MockReferenceCheck][]) {
    const id = body[field];
    const exists = check.rows().some((row) => row.id === id && row.section === section);

    if (!isUnset(id) && !exists) {
      return badRequest(
        `${check.label} ${String(id)} does not exist in the ${SECTION_ENTRY_NOUNS[section]}'s section (${SECTION_LABELS[section]})`,
      );
    }
  }

  return undefined;
}
