import { InCollectionsError, NotFoundError } from '../../../lib/httpErrors.ts';
import { removeFunkoFolder } from '../../../lib/imageStorage.ts';
import { logger } from '../../../lib/logger.ts';
import { funkosRepository } from '../funkos.repository.ts';
import { removalRepository } from './removal.repository.ts';
import type { DeleteFunkoQuery } from './removal.schema.ts';

const ENTITY = 'Funko';

const log = logger.child({ module: 'funkos' });

// The collections it is in, by name: "Owned", "Wishlist".
async function collectionNamesOf(funkoId: number): Promise<string[]> {
  const collectionsByFunko = await funkosRepository.collectionsByFunkoIds([funkoId]);

  return (collectionsByFunko.get(funkoId) ?? []).map((collection) => `"${collection.name}"`);
}

// A funko in a collection stays unless `force` is set; then every item of it goes with it. Files go after the rows.
export async function deleteFunko(id: number, { force }: DeleteFunkoQuery): Promise<void> {
  const funko = await funkosRepository.findById(id);

  if (!funko) throw new NotFoundError(ENTITY, id);

  const collectionNames = await collectionNamesOf(id);
  const isInCollections = collectionNames.length > 0;

  if (isInCollections && !force) {
    throw new InCollectionsError(
      `The funko is in ${collectionNames.join(', ')}. Send force=true to remove it from them and delete it`,
    );
  }

  const deleted = await removalRepository.deleteWithItems(id);

  if (!deleted) throw new NotFoundError(ENTITY, id);

  await removeFunkoFolder(id);
  log.info({ funkoId: id, force }, 'funko deleted');
}
