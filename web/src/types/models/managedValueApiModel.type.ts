// One value of a managed list (a category, a series, a maker...): what the Configurations page shows, renames and
// deletes, with how many entries use it. A value still in use cannot be deleted.
export interface ManagedValueApiModel {
  id: number;
  name: string;
  entryCount: number;
}
