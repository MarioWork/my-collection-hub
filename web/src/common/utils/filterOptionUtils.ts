import type { OptionalSelectOption } from '@components/OptionalSelectField';
import type { FilterOption } from '@components/SelectFilter';

// A managed list's values or a fixed set's choices, as a list filter's options.
export function toFilterOptions(rows: OptionalSelectOption[]): FilterOption[] {
  return rows.map((row) => ({ value: String(row.id), label: row.name }));
}
