import type { NamedApiModel } from '@app-types/models';

// What an empty optional fact reads as on an entry's summary tile.
export const NOT_SET = '—';

// A picked managed value (category, maker, author...) by name, or the dash when none is picked.
export function nameOrDash(row: NamedApiModel | null): string {
  return row?.name ?? NOT_SET;
}

// A fixed-set value (a title's type, a book's format) by its label, or the dash when none is picked.
export function labelOrDash<Value extends string>(value: Value | null, labels: Record<Value, string>): string {
  return value ? labels[value] : NOT_SET;
}
