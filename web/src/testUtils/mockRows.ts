import type { SectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';

// Finding the mock store's rows by name, for any test (no DOM needed).
type NamedRow = { name: string };

// The row with that name; throws when there is none, so a test never passes on a row that is not there.
export function rowNamed<Row extends NamedRow>(rows: Row[], name: string): Row {
  const row = rows.find((candidate) => candidate.name === name);

  if (!row) throw new Error(`No row named "${name}" in the mock store`);

  return row;
}

// A section's default collection (Owned) in the mock store: where a test's new entry gets its first copy.
export function defaultCollectionIdOf(section: SectionUtil): number {
  const collection = mockStore.collections.find((candidate) => candidate.section === section && candidate.isDefault);

  if (!collection) throw new Error(`No default collection for ${section} in the mock store`);

  return collection.id;
}
