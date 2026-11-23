// One value of a managed list (a category, a series...): what the Configurations page shows, renames and deletes.
// A value still in use cannot be deleted.
export interface ManagedValueApiModel {
  id: number;
  name: string;
  funkoCount: number;
}
