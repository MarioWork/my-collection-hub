// Finding the mock store's rows by name, for any test (no DOM needed).
type NamedRow = { name: string };

// The row with that name; throws when there is none, so a test never passes on a row that is not there.
export function rowNamed<Row extends NamedRow>(rows: Row[], name: string): Row {
  const row = rows.find((candidate) => candidate.name === name);

  if (!row) throw new Error(`No row named "${name}" in the mock store`);

  return row;
}
