import { FUNKO_SECTION } from '../../../lib/sections.ts';
import { deleteEntry } from '../../entries/entries.service.ts';
import type { DeleteFunkoQuery } from './removal.schema.ts';

// A funko in a collection stays unless `force` is set; then every item of it goes with it. The rules are every
// entry's (the entries service).
export async function deleteFunko(id: number, query: DeleteFunkoQuery): Promise<void> {
  await deleteEntry(id, FUNKO_SECTION, query);
}
