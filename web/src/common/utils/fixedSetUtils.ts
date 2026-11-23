// A fixed value set (a title's type, a book's format) on a form and a list: its choices, and a picked value back.
import type { OptionalSelectOption } from '@components/OptionalSelectField';

// A fixed set's choices, in its order, each named by its label: the form's dropdowns and the list's filters.
export function fixedSetOptions<Value extends string>(labels: Record<Value, string>): OptionalSelectOption[] {
  return (Object.keys(labels) as Value[]).map((value) => ({ id: value, name: labels[value] }));
}

// A select value back to one of the fixed set, or null for none (the API refuses anything else).
export function fixedOrNull<Value extends string>(value: string, allowed: Record<string, Value>): Value | null {
  return Object.values(allowed).find((option) => option === value) ?? null;
}
